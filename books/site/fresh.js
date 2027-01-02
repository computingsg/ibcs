/* Fresh questions for the flats of Blk 5 (B2) and the units of the playground (B1), and the kit from which the flats of
   Blk 1 (A1) and Blk 6 (B3) make theirs in a script of their own (site/fresh/b3-0101.js and so on).
   Each kind follows one question of a unit's stairs: the same form and the same dial, with new values.
   A question is made from its number alone, so "No. 7" of a kind is the same question for everyone, and
   tools/check-site.js can check every one of them before the page is published. The answers of B2.4 come
   from site/sims.js, and those of B2.1, B2.2, B2.3 and B2.5 from the few lines of JavaScript beside each kind. For each kind
   tools/fresh_answers.py works every answer out again by running the printed Python.
   The units of the playground print no code. Their answers come from the lines beside each kind as well, and
   tools/fresh_answers.py works them out again with the model that the unit's pages were made from (books/code).
   A question is { n, of, spec, stem: [BLOCK], parts: [PART] }: the same parts and blanks as in site/data, so
   the page marks it the same way. "spec" is what fresh_answers.py needs to answer it without this file. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var SIMS = node ? require('./sims.js') : root.SSBD_SIMS;
  var CHART = node ? require('./chart.js') : root.SSBD_CHART;
  var BIGO = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
  var MINUS = '\u2212';

  // ---------- the printed listings (tools/check-site.js compares each with typeset/gen) ----------
  var PY = {
    count_dish: ['def count_dish(dishes, name):', '    count = 0', '    for dish in dishes:', '        if dish == name:', '            count = count + 1', '    return count'],
    has_repeat: ['def has_repeat(dishes):', '    n = len(dishes)', '    for i in range(n):', '        for j in range(i + 1, n):', '            if dishes[i] == dishes[j]:', '                return True', '    return False'],
    linear_search: ['def linear_search(items, target):', '    for i in range(len(items)):', '        if items[i] == target:', '            return i', '    return -1'],
    binary_search: ['def binary_search(items, target):', '    low = 0', '    high = len(items) - 1', '    while low <= high:', '        mid = (low + high) // 2', '        if items[mid] == target:', '            return mid', '        elif items[mid] < target:', '            low = mid + 1', '        else:', '            high = mid - 1', '    return -1'],
    bubble_sort: ['def bubble_sort(a):', '    n = len(a)', '    for p in range(n - 1):', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]'],
    selection_sort: ['def selection_sort(a):', '    n = len(a)', '    for i in range(n - 1):', '        small = i', '        for j in range(i + 1, n):', '            if a[j] < a[small]:', '                small = j', '        if small != i:', '            a[i], a[small] = a[small], a[i]'],
    bubble_sort_stop: ['def bubble_sort_stop(a):', '    n = len(a)', '    for p in range(n - 1):', '        swapped = False', '        for i in range(n - 1 - p):', '            if a[i] > a[i + 1]:', '                a[i], a[i + 1] = a[i + 1], a[i]', '                swapped = True', '        if not swapped:', '            return'],
    lunch: ['def lunch(n):', '    if n == 0:', '        print("makan!")', '        return', '    print("take off tier", n)', '    lunch(n - 1)', '    print("put back tier", n)'],
    off: ['def off(n):', '    if n == 0:', '        return', '    print("off", n)', '    off(n - 1)'],
    back: ['def back(n):', '    if n == 0:', '        return', '    back(n - 1)', '    print("back", n)'],
    echo: ['def echo(word):', '    if word == "":', '        return', '    print(word)', '    echo(word[1:])'],
    wash: ['def wash(floor):', '    if floor == 0:', '        print("water off")', '        return', '    print("wash floor", floor)', '    wash(floor - 1)', '    print("take sign", floor)'],
    more: ['def more(empties):', '    if empties < 10:', '        return 0', '    cans = empties // 10', '    return cans + more(cans + empties % 10)'],
    side: ['def side(a, b):', '    if b == 0:', '        return a', '    return side(b, a % b)'],
    plates: ['def plates(dishes, take):', '    if take == 0 or take == dishes:', '        return 1', '    with_it = plates(dishes - 1, take - 1)', '    without = plates(dishes - 1, take)', '    return with_it + without'],
    // Level 1 (B2.1): programs and functions of four flats
    tally: ['total = 0', '', 'def add(boxes):', '    global total', '    cost = boxes * 68.80', '    total = total + boxes', '    return cost', '', 'first = add(2)', 'second = add(4)', 'print(total, second)'],
    early: ['price = 68.80', 'early = price', 'price = price + 4', 'boxes = 2', 'boxes = boxes + boxes'],
    battery: ['battery = 80', '', 'def play(minutes):', '    drain = minutes // 5', '    left = battery - drain', '    return left', '', 'after = play(32)', 'print(battery, after)'],
    mark: ['line = "07:06 #10-123: Not me."', 'cut = line.find(": ")', 'unit = line[6:cut]', 'message = line[cut + 2:]', 'floor = unit[1:3]', 'label = "floor " + floor', 'print(line.replace(unit, label))', 'print(message.upper())'],
    careful: ['lines = ["10", "8", "$20", "", "ten", "6"]', 'total = 0', 'skipped = 0', 'for line in lines:', '    try:', '        amount = int(line)', '        total = total + amount', '    except ValueError:', '        skipped = skipped + 1', '    finally:', '        print(total)', 'print("skipped", skipped)'],
    outside: ['lines = ["10", "8", "$20", "", "ten", "6"]', 'total = 0', 'skipped = 0', 'try:', '    for line in lines:', '        amount = int(line)', '        total = total + amount', 'except ValueError:', '    skipped = skipped + 1', 'print(total, skipped)'],
    sweets: ['sweets = 24', 'children = 5', 'print("open the tin")', 'try:', '    each = sweets // children', '    print("each child gets", each)', 'except ZeroDivisionError:', '    print("nobody came")', 'finally:', '    print("close the tin")', 'print("lights off")'],
    way_1: ['def way_1(text):', '    if text.isdigit():', '        return int(text)', '    return "Type a number."'],
    way_2: ['def way_2(text):', '    try:', '        return int(text)', '    except ValueError:', '        return "Type a number."'],
    highest: ['def highest(jumps):', '    level = 0', '    best = 0', '    for jump in jumps:', '        if jump == "Y":', '            level = level + 1', '            best = max(best, level)', '        else:', '            level = 0', '    return best'],
    prints: ['def highest(jumps):', '    level = 0', '    best = 0', '    for jump in jumps:', '        if jump == "Y":', '            level = level + 1', '            best = max(best, level)', '            print("A", jump, level, best)', '        print("B", jump, level, best)', '    print("C", jump, level, best)', '    return best'],
    // Level 2 (B2.2): the programs of its flats
    stools: ['leaving = ["07", "02", "11", "05"]', 'pile = []', 'for door in leaving:', '    pile.append(door)', 'print(pile[-1], len(pile))', 'while len(pile) > 0:', '    door = pile.pop()', '    print("return to", door)'],
    pile_trace: ['pile = []', 'pile.append("07")', 'pile.append("02")', 'print(pile.pop())', 'pile.append("11")', 'pile.append("05")', 'print(pile.pop())', 'print(pile.pop())', 'print(pile[-1])'],
    two: ['a = ["07", "02", "11", "05"]', 'b = []', 'while len(a) > 0:', '    b.append(a.pop())', 'print(b)'],
    typed: ['keys = "stoo<<ack"', 'text = []', 'for key in keys:', '    if key == "<":', '        text.pop()', '    else:', '        text.append(key)', 'print("".join(text))'],
    court: ['from collections import deque', 'teams = ["Red", "Blue", "Green", "White"]', 'queue = deque()', 'for team in teams:', '    queue.append(team)', 'print(queue[0], len(queue))', 'while len(queue) > 0:', '    team = queue.popleft()', '    print("on court:", team)'],
    queue_trace: ['from collections import deque', 'queue = deque()', 'queue.append("Red")', 'queue.append("Blue")', 'print(queue.popleft())', 'queue.append("Green")', 'queue.append("White")', 'print(queue.popleft())', 'print(queue.popleft())', 'print(queue[0])'],
    round: ['from collections import deque', 'queue = deque(["Green", "White", "Gold"])', 'stays = "Red"', 'comes = "Blue"', 'print(stays, "v", comes)', 'for winner in ["Blue", "Blue", "White"]:', '    if winner == stays:', '        queue.append(comes)', '    else:', '        queue.append(stays)', '        stays = winner', '    comes = queue.popleft()', '    print(stays, "v", comes)'],
    buffer: ['from collections import deque', 'frames = deque()', 'arrive = [2, 0, 0, 3, 0, 0]', 'for n in arrive:', '    for i in range(n):', '        frames.append("frame")', '    if len(frames) > 0:', '        frames.popleft()', '        print("show")', '    else:', '        print("wait")'],
    game: ['jump = [0, 10, 2, 13, 4, 5, 15, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 7, 18, 2, 20]', 'rolls = [3, 4, 6, 2, 5]', 'trail = []', 'place = 0', 'for roll in rolls:', '    place = jump[place + roll]', '    trail.append(place)', 'print(trail)', 'print(trail[0], len(trail))'],
    floor: ['board = [[20, 19, 18, 17, 16],', '         [11, 12, 13, 14, 15],', '         [10,  9,  8,  7,  6],', '         [ 1,  2,  3,  4,  5]]', 'place = 13', 'floor = 0', 'for row in range(len(board)):', '    for col in range(len(board[row])):', '        if board[row][col] == place:', '            floor = len(board) - row', 'print(floor)'],
    walk: ['seen = []', 'for row in range(len(board)):', '    for col in range(len(board[row])):', '        seen.append(board[row][col])'],
    walk_cols: ['seen = []', 'for col in range(len(board[0])):', '    for row in range(len(board)):', '        seen.append(board[row][col])'],
    gecko: ['total = 0', 'for row in range(len(pages)):', '    for col in range(len(pages[0])):', '        total = total + pages[row][col]'],
    poles: ['poles = [None] * 6', 'tree = []', 'poles[0] = "dove"', 'tree.append("dove")', 'poles[1] = "shama"', 'tree.append("shama")', 'poles[1] = None', 'tree.remove("shama")', 'poles[4] = "white-eye"', 'tree.append("white-eye")'],
    // Level 3 (B2.3): the programs of its flats
    juice: ['oranges = 40', 'cups = 12', 'sold = 0', 'cups = cups - 1', 'oranges = oranges - 4', 'sold = sold + 1', 'takings = sold * 2', 'print(oranges, cups, takings)'],
    juice_count: ['oranges = 40', 'sold = 0', 'while oranges >= 4:', '    sold = sold + 1', 'oranges = oranges - 4'],
    situps: ['situps = 38', 'if situps > 42:', '    grade = "A"', 'elif situps >= 40:', '    grade = "B"', 'elif situps >= 37:', '    grade = "C"', 'elif situps >= 34:', '    grade = "D"', 'elif situps >= 31:', '    grade = "E"', 'else:', '    grade = "none"', 'print(situps, grade)'],
    situps_long: ['situps = 38', 'if situps > 42:', '    grade = "A"', 'elif situps >= 40 and situps <= 42:', '    grade = "B"', 'elif situps >= 37 and situps <= 39:', '    grade = "C"'],
    station: ['boy = True', 'age = 15', 'if boy and age >= 15:', '    station = "pull-ups"', 'else:', '    station = "inclined pull-ups"', 'print(station)'],
    nested_a: ['if boy:', '    if age >= 15:', '        print("pull-ups")', '    else:', '        print("inclined")'],
    nested_b: ['if boy:', '    if age >= 15:', '        print("pull-ups")', 'else:', '    print("inclined")'],
    monday: ['day = "Wednesday"', 'if day == "Saturday" or "Sunday":', '    print("Monday off")', 'else:', '    print("no extra day")'],
    letters: ['batter = 90', 'made = 0', 'while batter >= 20:', '    batter = batter - 20', '    made = made + 1', 'print(made, batter)'],
    wafers: ['batter = 90', 'for wafer in range(1, 5):', '    batter = batter - 20', '    print(wafer, batter)'],
    toast: ['colour = 0', 'while True:', '    colour = colour + 40', '    if colour >= 100:', '        break', 'print(colour)'],
    moulds: ['batter = 130', 'made = 0', 'while batter >= 20:', '    for mould in range(4):', '        batter = batter - 20', '        made = made + 1', 'print(made, batter)'],
    half: ['left = 60', 'days = 0', 'while left > 1:', '    left = left // 2', '    days = days + 1', 'print(days, left)'],
    garland_a: ['line = ""', 'for flower in range(5):', '    line = line + "o-"', 'print(line)'],
    garland_b: ['line = "o"', 'for flower in range(4):', '    line = line + "-o"', 'print(line)'],
    yusheng: ['plate = ["carrot", "radish", "fish", "pomelo", "peanuts", "crisps"]', 'wishes = 0', 'for item in plate:', '    if item == "fish":', '        continue', '    wishes = wishes + 1', 'print(wishes)'],
    notices: ['def plural(n, word):', '    if n == 1:', '        return "1 " + word', '    return str(n) + " " + word + "s"', '', 'def notice(lifts, hours):', '    what = plural(lifts, "lift")', '    period = plural(hours, "hour")', '    return what + " closed for " + period', '', 'print(notice(1, 2))', 'print(notice(2, 1))'],
    says: ['def plural(n, word):', '    if n == 1:', '        print("1 " + word)', '    print(str(n) + " " + word + "s")', '', 'print(plural(1, "lift"))'],
    cousin_1: ['def plural(n, word):', '    text = str(n) + " " + word', '    if n != 1:', '        text = text + "s"', '    return text'],
    cousin_2: ['def plural(n, word):', '    if n > 1:', '        return str(n) + " " + word + "s"', '    return str(n) + " " + word'],
    fog_typed: ['print("Fogging at Blk 12. Close windows.")', 'print("Fogging at Blk 14. Close windows.")', 'print("Fogging at Blk 16. Close windows.")'],
    fog_once: ['def fog(block):', '    text = "Fogging at Blk " + str(block)', '    return text + ". Close windows."', '', 'for block in [12, 14, 16]:', '    print(fog(block))'],
    post: ['def post(notices):', '    for text in notices:', '        print(text)', '', 'board = ["lift closed", "fogging", "no water"]', 'post(board)', 'post(board)'],
    // B2.5.1: the programs that read and write files. packets is printed with three gaps
    count: ['reader = open("count.txt", "r")', 'text = reader.readline()', 'reader.close()', 'count = int(text) + 1', 'writer = open("count.txt", "w")', 'writer.write(str(count) + "\\n")', 'writer.close()', 'print("Good morning number", count)'],
    mornings: ['reader = open("chat.txt", "r")', 'count = 0', 'line = reader.readline()', 'while line != "":', '    if "Good morning" in line:', '        count = count + 1', '    line = reader.readline()', 'reader.close()', 'print(count)'],
    lines_for: ['reader = open("chat.txt", "r")', 'lines = 0', 'for line in reader:', '    lines = lines + 1', 'reader.close()', 'print(lines)'],
    packets: ['reader = open("packet.txt", "r")', 'total = 0', 'skipped = 0', 'line = reader.readline()', 'while __A__:', '    try:', '        total = total + __B__', '    except ValueError:', '        skipped = skipped + 1', '    line = __C__', 'reader.close()', 'print(total, skipped)']
  };
  var JV = { // the Java that the book prints beside the Python
    has_repeat: ['static boolean hasRepeat(String[] dishes) {', '    int n = dishes.length;', '    for (int i = 0; i < n; i++) {', '        for (int j = i + 1; j < n; j++) {', '            if (dishes[i].equals(dishes[j])) {', '                return true;', '            }', '        }', '    }', '    return false;', '}'],
    linear_search: ['static int linearSearch(int[] items, int target) {', '    for (int i = 0; i < items.length; i++) {', '        if (items[i] == target) {', '            return i;', '        }', '    }', '    return -1;', '}'],
    binary_search: ['static int binarySearch(int[] items, int target) {', '    int low = 0;', '    int high = items.length - 1;', '    while (low <= high) {', '        int mid = (low + high) / 2;', '        if (items[mid] == target) {', '            return mid;', '        } else if (items[mid] < target) {', '            low = mid + 1;', '        } else {', '            high = mid - 1;', '        }', '    }', '    return -1;', '}'],
    bubble_sort: ['static void bubbleSort(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '            }', '        }', '    }', '}'],
    selection_sort: ['static void selectionSort(int[] a) {', '    int n = a.length;', '    for (int i = 0; i < n - 1; i++) {', '        int small = i;', '        for (int j = i + 1; j < n; j++) {', '            if (a[j] < a[small]) {', '                small = j;', '            }', '        }', '        if (small != i) {', '            int spare = a[i];', '            a[i] = a[small];', '            a[small] = spare;', '        }', '    }', '}'],
    bubble_sort_stop: ['static void bubbleSortStop(int[] a) {', '    int n = a.length;', '    for (int p = 0; p < n - 1; p++) {', '        boolean swapped = false;', '        for (int i = 0; i < n - 1 - p; i++) {', '            if (a[i] > a[i + 1]) {', '                int spare = a[i];', '                a[i] = a[i + 1];', '                a[i + 1] = spare;', '                swapped = true;', '            }', '        }', '        if (!swapped) {', '            return;', '        }', '    }', '}'],
    lunch: ['static void lunch(int n) {', '    if (n == 0) {', '        System.out.println("makan!");', '        return;', '    }', '    System.out.println("take off tier " + n);', '    lunch(n - 1);', '    System.out.println("put back tier " + n);', '}'],
    wash: ['static void wash(int floor) {', '    if (floor == 0) {', '        System.out.println("water off");', '        return;', '    }', '    System.out.println("wash floor " + floor);', '    wash(floor - 1);', '    System.out.println("take sign " + floor);', '}'],
    more: ['static int more(int empties) {', '    if (empties < 10) {', '        return 0;', '    }', '    int cans = empties / 10;', '    return cans + more(cans + empties % 10);', '}'],
    situps: ['int situps = 38;', 'String grade;', 'if (situps > 42) {', '    grade = "A";', '} else if (situps >= 40) {', '    grade = "B";', '} else if (situps >= 37) {', '    grade = "C";', '} else if (situps >= 34) {', '    grade = "D";', '} else if (situps >= 31) {', '    grade = "E";', '} else {', '    grade = "none";', '}', 'System.out.println(situps + " " + grade);'],
    station: ['boolean boy = true;', 'int age = 15;', 'String station;', 'if (boy && age >= 15) {', '    station = "pull-ups";', '} else {', '    station = "inclined pull-ups";', '}', 'System.out.println(station);'],
    juice: ['int oranges = 40;', 'int cups = 12;', 'int sold = 0;', 'cups = cups - 1;', 'oranges = oranges - 4;', 'sold = sold + 1;', 'int takings = sold * 2;', 'System.out.println(oranges + " " + cups + " " + takings);'],
    letters: ['int batter = 90;', 'int made = 0;', 'while (batter >= 20) {', '    batter = batter - 20;', '    made = made + 1;', '}', 'System.out.println(made + " " + batter);'],
    wafers: ['int batter = 90;', 'for (int wafer = 1; wafer < 5; wafer++) {', '    batter = batter - 20;', '    System.out.println(wafer + " " + batter);', '}'],
    toast: ['int colour = 0;', 'do {', '    colour = colour + 40;', '} while (colour < 100);', 'System.out.println(colour);'],
    notices: ['static String plural(int n, String word) {', '    if (n == 1) {', '        return "1 " + word;', '    }', '    return n + " " + word + "s";', '}', '', 'static String notice(int lifts, int hours) {', '    String what = plural(lifts, "lift");', '    String period = plural(hours, "hour");', '    return what + " closed for " + period;', '}', '', 'public static void main(String[] args) {', '    System.out.println(notice(1, 2));', '    System.out.println(notice(2, 1));', '}'],
    count: ['BufferedReader reader = new BufferedReader(', '        new FileReader("count.txt"));', 'String text = reader.readLine();', 'reader.close();', 'int count = Integer.parseInt(text) + 1;', 'FileWriter writer = new FileWriter("count.txt");', 'writer.write(count + "\\n");', 'writer.close();', 'System.out.println("Good morning number " + count);'],
    mornings: ['BufferedReader reader = new BufferedReader(', '        new FileReader("chat.txt"));', 'int count = 0;', 'String line = reader.readLine();', 'while (line != null) {', '    if (line.contains("Good morning")) {', '        count = count + 1;', '    }', '    line = reader.readLine();', '}', 'reader.close();', 'System.out.println(count);'],
    lines_for: ['Scanner reader = new Scanner(new File("chat.txt"));', 'int lines = 0;', 'while (reader.hasNextLine()) {', '    String line = reader.nextLine();', '    lines = lines + 1;', '}', 'reader.close();', 'System.out.println(lines);'],
    packets: ['BufferedReader reader = new BufferedReader(', '        new FileReader("packet.txt"));', 'int total = 0;', 'int skipped = 0;', 'String line = reader.readLine();', 'while (__A__) {', '    try {', '        total = total + __B__;', '    } catch (NumberFormatException e) {', '        skipped = skipped + 1;', '    }', '    line = __C__;', '}', 'reader.close();', 'System.out.println(total + " " + skipped);']
  };

  // ---------- chance from a number, so that a question can be made again ----------
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function chance(seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var r = {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (list) { return list[Math.floor(next() * list.length)]; },
      bool: function (p) { return next() < (p == null ? 0.5 : p); },
      shuffle: function (list) {
        var b = list.slice();
        for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
        return b;
      },
      sample: function (list, k) { return r.shuffle(list).slice(0, k); }
    };
    return r;
  }

  // ---------- words and numbers ----------
  function nf(n) { // 1,000,000 and −1
    var s = String(Math.abs(n)).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? MINUS : '') + s.join('.');
  }
  function many(n, one, more) { return nf(n) + ' ' + (n === 1 ? one : more); }
  function list(a) { return a.map(function (x) { return typeof x === 'number' ? nf(x) : x; }).join(', '); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function range(a, b) { var out = []; for (var i = a; i < b; i++) out.push(i); return out; }
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function sameList(a, b) { return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  // ---------- blanks, parts and blocks, in the shapes of site/data ----------
  function traps(right, wrong, keep) { // [[value, hint], ...]: without the right answer and without repeats
    var out = [], seen = [JSON.stringify(right)];
    (wrong || []).forEach(function (t) {
      if (!t) return;
      var key = JSON.stringify(t[0]);
      if (seen.indexOf(key) >= 0 || (keep && !keep(t[0]))) return;
      seen.push(key);
      out.push({ v: t[0], say: t[1] });
    });
    return out;
  }
  function num(l, a, wrong, more) {
    var f = { k: 'num', l: l, a: a }, key;
    if (more) for (key in more) f[key] = more[key];
    var t = traps(a, wrong, function (v) {
      return typeof v === 'number' && isFinite(v) && !(f.lo != null && v >= f.lo && v <= f.hi) && !(f.also || []).some(function (run) { return v >= run[0] && v <= run[1]; });
    });
    if (t.length) f.t = t;
    return f;
  }
  function pick(l, o, right, wrong) { // the right option and the traps are named by their words
    var f = { k: 'pick', l: l, o: o, a: [o.indexOf(right)] };
    var t = traps(right, wrong, function (v) { return o.indexOf(v) >= 0; }).map(function (x) { return { v: o.indexOf(x.v), say: x.say }; });
    if (t.length) f.t = t;
    return f;
  }
  function seq(l, a, wrong) {
    var s = a.map(String), f = { k: 'seq', l: l, a: s };
    var t = traps(s, (wrong || []).map(function (x) { return x && [x[0].map(String), x[1]]; }), function (v) { return v.length > 0; });
    if (t.length) f.t = t;
    return f;
  }
  function text(l, answers, wrong, shown) {
    var f = { k: 'text', l: l, a: answers };
    if (shown) f.d = shown;
    var t = traps(null, wrong, function (v) { return answers.indexOf(v) < 0; });
    if (t.length) f.t = t;
    return f;
  }
  // text that a program holds or prints, as a learner types it
  function loose(t) { return String(t).toLowerCase().replace(/\s+/g, '').replace(/[×·]/g, '*').replace(/²/g, '^2').replace(/\u2212/g, '-').replace(/÷/g, '/'); } // the form in which the page compares typed text
  function tidy(t) { return String(t).trim().replace(/\s+/g, ' '); }   // the form where capital letters and spaces count
  // forms: every way of typing the answer. strict: capital letters and spaces count, when the answer has any
  function words(l, forms, wrong, shown, strict) {
    var exact = !!strict && forms.some(function (a) { return loose(a) !== tidy(a); }), form = exact ? tidy : loose;
    var f = text(l, forms.map(form), (wrong || []).map(function (w) { var v = w ? String(w[0]) : ''; return v && v === tidy(v) ? [form(v), w[1]] : null; }), String(shown).replace(/^-(?=\d)/, MINUS));
    if (exact) f.exact = true;
    return f;
  }
  function said(l, value, wrong, strict) { return words(l, [value], wrong, value, strict); }   // what a program prints
  function held(l, value, wrong, strict) { return words(l, [value, '"' + value + '"', "'" + value + "'"], wrong, value, strict); }   // a piece of text: with its quotes or without
  // a line of code that the learner types: capital letters count, and so do the spaces that code needs (between two words, inside quotes).
  // The page meets a trap as it is typed, and failing that without its capital letters and spaces
  // ----- the form of a typed line of code: the same lines as in site/book.js, and tools/check-site.js compares the two -----
  // A typed line of code is compared token by token. Capital letters count. A space counts only where it parts two
  // tokens that would run together without it (two words, or two signs that would make one, as in "- -") and inside quotes.
  var CODE_SIGNS = ['>>>=', '**=', '//=', '<<=', '>>=', '>>>', '...', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '&&', '||', '++', '--', '**', '//', '<<', '>>', '->', '::', ':='];
  function codeTokens(t) {
    var out = [], i = 0, c, j, k, sign;
    t = String(t);
    while (i < t.length) {
      c = t.charAt(i);
      if (/\s/.test(c)) { i += 1; continue; }
      if (c === '"' || c === "'") {                                  // text in quotes is one token, kept as it is typed
        j = i + 1;
        while (j < t.length && t.charAt(j) !== c) j += t.charAt(j) === '\\' ? 2 : 1;
        out.push(t.slice(i, j + 1)); i = j + 1; continue;
      }
      if (/[A-Za-z0-9_]/.test(c)) {                                  // a word or a number
        j = i;
        while (j < t.length && /[A-Za-z0-9_]/.test(t.charAt(j))) j += 1;
        if (!/^(f|r|b|u|fr|rf|br|rb)$/i.test(t.slice(i, j)) || (t.charAt(j) !== '"' && t.charAt(j) !== "'")) { out.push(t.slice(i, j)); i = j; continue; }
        c = t.charAt(j);                                             // Python's f"..." is one token: no space may follow the f
        k = j + 1;
        while (k < t.length && t.charAt(k) !== c) k += t.charAt(k) === '\\' ? 2 : 1;
        out.push(t.slice(i, k + 1)); i = k + 1; continue;
      }
      sign = c;
      for (k = 0; k < CODE_SIGNS.length; k += 1) if (t.substr(i, CODE_SIGNS[k].length) === CODE_SIGNS[k]) { sign = CODE_SIGNS[k]; break; }
      out.push(sign); i += sign.length;
    }
    return out;
  }
  function codeForm(t) {                                             // the tokens, with a space only where two would run together
    var out = '', last = '', toks = codeTokens(t), i, two;
    for (i = 0; i < toks.length; i += 1) {
      two = last === '' ? null : codeTokens(last + toks[i]);
      out += (two && !(two.length === 2 && two[0] === last && two[1] === toks[i]) ? ' ' : '') + toks[i];
      last = toks[i];
    }
    return out;
  }
  // ----- end of the form of a typed line of code -----
  function typedCode(l, forms, wrong, shown) {
    var f = text(l, forms.map(codeForm), (wrong || []).map(function (w) { return w ? [codeForm(w[0]), w[1]] : null; }), shown);
    f.code = true;
    return f;
  }
  // text blanks whose boxes must not differ in width, because the width would say which answer is which
  function sameWidth(blanks) {
    var most = 0, texts = blanks.filter(function (f) { return f.k === 'text'; });
    texts.forEach(function (f) { f.a.concat(f.d ? [f.d] : [], (f.t || []).map(function (t) { return String(t.v); })).forEach(function (a) { most = Math.max(most, a.length); }); });
    if (most > 9) texts.forEach(function (f) { f.w = most > 16 ? 'wide' : 'long'; });
    return blanks;
  }
  function part(say, marks, more) { // marks: the things to mark. Each is a list of blanks, or { f: blanks, why: the working }
    var p = { say: say, m: marks.length, mk: marks.map(function (m) { return Array.isArray(m) ? { f: m } : m; }) }, key;
    if (more) for (key in more) p[key] = more[key];
    return p;
  }
  function P(x) { return { t: 'p', x: x }; }
  function TABLE(head, rows, cap, stack) { var b = { t: 'table', head: head, rows: rows }; if (cap) b.cap = cap; if (stack) b.stack = true; return b; }   // stack: on a phone, each row is a small card (for long code)
  // flowcharts side by side: each is { d: the chart as data, cap: its name }. site/chart.js draws them
  function CHARTS(list) { return { t: 'chart', charts: list }; }
  function ROW(cells, cap, what) { var b = { t: 'row', cells: cells.map(String), what: what || 'doors' }; if (cap) b.cap = cap; return b; }
  // a listing. edits: [[old, new], ...], each changing the one line that holds "old"; the changed lines are marked
  function edited(lines, edits) {
    var out = lines.slice(), mark = [];
    (edits || []).forEach(function (e) {
      var at = -1;
      out.forEach(function (line, i) { if (line.indexOf(e[0]) >= 0) { if (at >= 0) throw new Error('two lines hold ' + e[0]); at = i; } });
      if (at < 0) throw new Error('no line holds ' + e[0]);
      out[at] = out[at].replace(e[0], e[1]);
      if (mark.indexOf(at + 1) < 0) mark.push(at + 1);
    });
    return { lines: out, mark: mark.sort(function (a, b) { return a - b; }) };
  }
  // name: a printed listing. more: { cap, fold: true to keep it closed until asked for, edits, java: the same edits in the Java, mark }
  function CODE(name, more) { return listing(name, PY[name], JV[name], more); }
  function listing(name, pyLines, jvLines, more) {
    more = more || {};
    var py = edited(pyLines, more.edits);
    var b = { t: 'code', lang: 'python', lines: py.lines };
    var mark = more.mark || py.mark;
    if (mark.length) b.mark = mark;
    if (more.cap) b.cap = more.cap;
    if (more.fold) b.fold = more.fold === true ? 'The code, as the book prints it: `' + name + '`' : more.fold;
    if (jvLines && (!more.edits || more.java)) {
      var jv = edited(jvLines, more.java), jmark = more.jmark || (more.mark ? [] : jv.mark);
      b.java = { lines: jv.lines };
      if (jmark.length) b.java.mark = jmark;
    }
    return b;
  }
  function LINES(lines, cap, mark) { var b = { t: 'code', lang: 'python', lines: lines }; if (cap) b.cap = cap; if (mark) b.mark = mark; return b; }

  // ---------- the kinds ----------
  var KINDS = {};
  function kind(code, k) { k.code = code; (KINDS[code] = KINDS[code] || []).push(k); }
  function find(code, id) {
    var ks = KINDS[code] || [];
    for (var i = 0; i < ks.length; i++) if (ks[i].id === id) return ks[i];
    return null;
  }
  function make(code, id, n) { // question number n of a kind. The numbers go round: after the last comes No. 1
    var k = find(code, id);
    if (!k) return null;
    if (k.list && !k.order) { k.order = chance(hash(code + '/' + id)).shuffle(k.list); k.of = k.order.length; }
    n = Math.floor(Number(n));
    if (!isFinite(n)) n = 1;   // a number that was stored wrongly: start again at No. 1
    var no = ((n - 1) % k.of + k.of) % k.of + 1;
    var q = k.make(chance(hash(code + '/' + id + '/' + no)), k.order ? k.order[no - 1] : no);
    q.spec.k = code + '/' + id;
    q.n = no;
    q.of = k.of;
    return q;
  }

  // ===================== B2.4.1 Big O: how algorithms scale =====================
  var DISHES = ['fried bee hoon', 'chicken curry', 'agar-agar', 'sambal eggs', 'fruit', 'ondeh-ondeh', 'mee siam', 'chicken wings'];
  var STEPS = {
    '+1': { code: 'i = i + 1', op: '+', k: 1 }, '+2': { code: 'i = i + 2', op: '+', k: 2 }, '+3': { code: 'i = i + 3', op: '+', k: 3 },
    '+5': { code: 'i = i + 5', op: '+', k: 5 }, '+10': { code: 'i = i + 10', op: '+', k: 10 },
    '*2': { code: 'i = i * 2', op: '*', k: 2 }, '*3': { code: 'i = i * 3', op: '*', k: 3 }, '*10': { code: 'i = i * 10', op: '*', k: 10 }
  };
  function loopLines(step) { return ['i = 1', 'while i < n:', '    ' + STEPS[step].code]; }
  function after(step, t) { var s = STEPS[step]; return s.op === '*' ? Math.pow(s.k, t) : 1 + s.k * t; } // i after t turns
  function walk(step, t) { // the values of i: "1, 3, 5, ..., 99, 101"
    var v = t <= 6 ? range(0, t + 1) : [0, 1, 2, -1, t - 1, t];
    return v.map(function (x) { return x < 0 ? '...' : nf(after(step, x)); }).join(', ');
  }
  function turnField(name, step, n) {
    var s = STEPS[step], t = SIMS.count.loop(n, s.op, s.k);
    var wrong = [
      [t - 1, 'After ' + many(t - 1, 'turn', 'turns') + ' `i` is ' + nf(after(step, t - 1)) + ', which is still below ' + nf(n) + '. One more turn.'],
      [t + 1, 'After ' + many(t, 'turn', 'turns') + ' `i` is ' + nf(after(step, t)) + '. That is not below ' + nf(n) + ', so the loop has stopped.']
    ];
    if (s.op === '+') {
      wrong.push(s.k === 1 ? [n, '`i` starts at 1, and the loop stops when `i` reaches n. That is n ' + MINUS + ' 1 turns.']
        : [n - 1, 'That is the count for adding 1. This loop adds ' + s.k + ' each turn, so divide by ' + s.k + '.']);
      if (s.k > 1) wrong.push([n, 'That is about the count for adding 1. This loop adds ' + s.k + ' each turn.'], [Math.floor(n / s.k), '`i` starts at 1, not at 0, so the gap to cover is ' + nf(n - 1) + '. Divide that by ' + s.k + ' and round up.']);
    } else {
      wrong.push([Math.floor(n / s.k), 'That divides n once. Count how many times `i` is multiplied by ' + s.k + ' before it reaches ' + nf(n) + ': 1, ' + s.k + ', ' + s.k * s.k + ' and so on.'],
        [n - 1, 'That is the count for adding 1. Multiplying gets there far sooner: 1, ' + s.k + ', ' + s.k * s.k + ' and so on.']);
    }
    return { f: [num(name, t, wrong)], why: 'In ' + name + ', `i` goes ' + walk(step, t) + ': ' + many(t, 'turn', 'turns') + '.' };
  }
  function bigField(name, step) {
    var s = STEPS[step];
    return pick(name, BIGO, s.op === '*' ? 'O(log n)' : 'O(n)', s.op === '*'
      ? [['O(n)', 'Twice the n does not mean twice the turns here. Each time n is ' + s.k + ' times bigger, the loop needs only one more turn.'], ['O(n²)', 'There is one loop only, and it turns far fewer than n times.']]
      : [['O(log n)', s.k > 1 ? 'Adding ' + s.k + ' divides the turns by ' + s.k + '. That is a constant, and Big O drops constants.' : 'The turns grow in step with n: twice the n, twice the turns.'], ['O(1)', 'The turns grow when n grows, so it cannot be O(1).']]);
  }
  kind('B2.4.1', {
    id: 'turns', q: 1, land: 1, form: 'Compare', tag: 'one symbol of the loop', keeps: 'where `i` starts, and the test `i < n`',
    list: (function () {
      var out = [];
      [['+2', '*2', [16, 20, 64, 100, 128, 1000, 1024]], ['+3', '*3', [27, 30, 81, 100, 243, 1000]], ['+10', '*10', [100, 1000, 5000, 10000, 1000000]],
        ['+1', '+2', [17, 51, 100, 1001]], ['+2', '+5', [21, 51, 101, 1000]], ['*2', '*3', [81, 100, 729, 1000, 4096]], ['*2', '*10', [100, 1000, 10000, 1000000]],
        ['+1', '*2', [20, 128, 500, 4096]]].forEach(function (c) { c[2].forEach(function (n, i) { out.push(i % 2 ? [c[1], c[0], n] : [c[0], c[1], n]); }); });
      return out;
    })(),
    make: function (r, c) {
      var a = STEPS[c[0]], b = STEPS[c[1]], n = c[2], why;
      if (a.op !== b.op) why = 'Adding makes the turns grow in step with n: O(n). Multiplying makes `i` race, and the turns grow by one each time n is ' + (a.op === '*' ? a.k : b.k) + ' times bigger: O(log n).';
      else if (a.op === '+') why = 'Both loops add, so both are O(n). One makes fewer turns than the other by a fixed factor, and Big O drops that constant.';
      else why = 'Both loops multiply, so both are O(log n). A bigger multiplier changes the base of the log by a fixed factor, and Big O drops that constant.';
      return {
        spec: { n: n, a: a.code, b: b.code },
        stem: [P('The two loops are the same except for line 3. Count the turns of each for **n = ' + nf(n) + '**.'), LINES(loopLines(c[0]), 'Loop A', [3]), LINES(loopLines(c[1]), 'Loop B', [3])],
        parts: [part('Turns for n = ' + nf(n), [turnField('loop A', c[0], n), turnField('loop B', c[1], n)]),
          part('The Big O of each loop', [[bigField('loop A', c[0]), bigField('loop B', c[1])]], { why: why })]
      };
    }
  });

  function sheetWith(names, twin, i, j) { // the dishes in order, with the twin at places i and j
    var rest = names.filter(function (x) { return x !== twin; }), out = [], k = 0;
    for (var p = 0; p < names.length + 1; p++) out.push(p === i || p === j ? twin : rest[k++]);
    return out;
  }
  function roundsSay(s, i, j, c) { // how has_repeat reaches the pair at places i and j
    if (i === 0) return 'Place 0 is compared with places 1 to ' + j + ', and place ' + j + ' is its twin: ' + many(c, 'comparison', 'comparisons') + '.';
    var terms = range(0, i).map(function (x) { return s - 1 - x; });
    return (i === 1 ? 'The round for place 0 finds nothing: ' + terms[0] + ' comparisons.' : 'The rounds for places 0 to ' + (i - 1) + ' find nothing: ' + terms.join(' + ') + ' = ' + sum(terms) + ' comparisons.') +
      ' Then place ' + i + ' meets its twin at place ' + j + ' after ' + (j - i) + ' more: ' + c + ' in all.';
  }
  kind('B2.4.1', {
    id: 'lucky', q: 2, land: 1, form: 'Sabo', tag: 'the list itself', keeps: 'the code, the dishes and the size of the list', of: 60,
    make: function (r) {
      var s = r.pick([5, 6, 6, 7]), names = r.sample(DISHES, s - 1), twin = r.pick(names), most = s * (s - 1) / 2;
      var pairs = [], A, B, tries = 0;
      range(0, s).forEach(function (i) { range(i + 1, s).forEach(function (j) { pairs.push([i, j]); }); });
      var count = function (p) { return SIMS.count.hasRepeat(sheetWith(names, twin, p[0], p[1])).looks; };
      do { A = r.pick(pairs); B = r.pick(pairs); tries++; } while (Math.abs(count(A) - count(B)) < 3 && tries < 200);
      var sa = sheetWith(names, twin, A[0], A[1]), sb = sheetWith(names, twin, B[0], B[1]), ca = count(A), cb = count(B);
      var field = function (name, p, c) {
        return { f: [num(name, c, [
          p[0] > 0 ? [p[1] - p[0], 'That counts the last round only. Add the rounds before it, which found nothing.'] : null,
          [most, 'The code returns as soon as it finds the pair. It does not finish the loops.'],
          [p[1], 'That is the place of the second ' + twin + '. Count the comparisons that the code makes before it reaches that pair.'],
          [c + 1, 'One too many. The comparison that finds the pair is the last one: the code returns at once.']
        ])], why: roundsSay(s, p[0], p[1], c) };
      };
      var terms = range(1, s).reverse();
      return {
        spec: { a: sa, b: sb, size: s },
        stem: [P('Sheets A and B hold the same ' + s + ' dishes in a different order. On each sheet, ' + twin + ' is there twice.'),
          TABLE(['place', 'sheet A', 'sheet B'], range(0, s).map(function (i) { return [String(i), sa[i], sb[i]]; })), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons before `has_repeat` returns', [field('sheet A', A, ca), field('sheet B', B, cb)]),
          part('The most comparisons that any sheet of ' + s + ' dishes can need', [{ f: [num('the most', most, [
            [s * s, 'The inner loop starts at `i + 1`: no dish is compared with itself, and no pair is compared twice.'],
            [s * (s - 1), 'Each pair is compared once only. Halve that.'],
            [s - 1, 'That is the first round only. Every dish is compared with all the dishes after it.'],
            [Math.max(ca, cb), 'A sheet with no repeat at all makes the code compare every pair.']
          ])], why: terms.join(' + ') + ' = ' + most + ', which is ' + s + ' × ' + (s - 1) + ' ÷ 2. A sheet with no repeat needs them all, and Big O describes this worst case.' }])]
      };
    }
  });

  function noRepeat(n) { return SIMS.count.hasRepeat(range(0, n)).looks; } // every pair of n different dishes
  kind('B2.4.1', {
    id: 'predict', q: 4, land: 2, form: 'Predict', tag: 'the size of the list', keeps: 'the code; always the worst case',
    list: (function () {
      var out = [];
      [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 80, 120].forEach(function (n) { [2, 3, 10].forEach(function (f) { if (!(n === 10 && f === 10) && !(n === 100)) out.push([n, f]); }); });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], f = c[1], m = n * f, c1 = noRepeat(n), c2 = noRepeat(m), ratio = c2 / c1;
      var wrong = function (x) { return [[x * x, 'The inner loop starts at `i + 1`, so no pair is compared twice: about half of n × n.'], [x * (x - 1), 'Each pair is compared once only. Halve that.'], [x - 1, 'That is the first round only. The code goes on to compare every pair.'], [x * (x + 1) / 2, 'The first dish has ' + nf(x - 1) + ' dishes after it, not ' + nf(x) + '.']]; };
      return {
        spec: { n: n, f: f },
        stem: [P('A potluck sheet has **no repeat**, so `has_repeat` compares every pair of dishes before it returns `False`.'), CODE('has_repeat', { fold: true })],
        parts: [part('Comparisons', [[num(nf(n) + ' dishes', c1, wrong(n))], [num(nf(m) + ' dishes', c2, wrong(m))]],
          { why: nf(n) + ' × ' + nf(n - 1) + ' ÷ 2 = ' + nf(c1) + ', and ' + nf(m) + ' × ' + nf(m - 1) + ' ÷ 2 = ' + nf(c2) + '.' }),
          part('The second sheet is ' + f + ' times longer. The work is', [[num('about', f * f, [
            [f, 'That is how the work of an O(n) loop grows. Divide your second count by your first.'],
            [2 * f, 'Divide your second count by your first.']
          ], { lo: f * f, hi: Math.ceil(ratio * 100) / 100, about: true, u: 'times more', d: 'about ' + f * f })]],
            { why: nf(c2) + ' ÷ ' + nf(c1) + ' is about ' + ratio.toFixed(1) + '. For O(n²), ' + f + ' times the dishes means about ' + f + ' × ' + f + ' = ' + f * f + ' times the work.' })]
      };
    }
  });

  var GROW = ['stay the same', 'go up by a fixed amount', 'double', 'a little more than double', 'grow 4 times', 'are squared'];
  var GROWS = {
    one: { grow: 'stay the same', big: 'O(1)' }, log: { grow: 'go up by a fixed amount', big: 'O(log n)' },
    line: { grow: 'double', big: 'O(n)' }, square: { grow: 'grow 4 times', big: 'O(n²)' }
  };
  function stepsOf(p, n) { // the steps of a hidden program for a list of n
    if (p.kind === 'one') return p.k;
    if (p.kind === 'log') return p.k * SIMS.count.loop(n, '*', 2);
    if (p.kind === 'line') return p.k * n;
    return p.half ? n * (n - 1) / 2 : n * n;
  }
  function mysteryPart(name, p, sizes, next) {
    var v = sizes.map(function (n) { return stepsOf(p, n); }), g = GROWS[p.kind], exact = stepsOf(p, next), last = v[2], more = null, why, wrong;
    if (p.kind === 'one') { why = 'The steps never change: O(1). For n = ' + nf(next) + ' they are still ' + nf(exact) + '.'; wrong = [[2 * last, 'The steps did not change when n doubled before. They do not change now.']]; }
    else if (p.kind === 'log') { why = 'Each time n doubles, ' + (v[1] - v[0]) + ' is added: O(log n). For n = ' + nf(next) + ': ' + nf(last) + ' + ' + (v[1] - v[0]) + ' = ' + nf(exact) + '.'; wrong = [[2 * last, 'Each doubling of n added ' + (v[1] - v[0]) + ' to the steps. It did not double them.'], [last, 'One more doubling of n adds ' + (v[1] - v[0]) + ' once more.']]; }
    else if (p.kind === 'line') { why = 'Each time n doubles, the steps double: O(n). For n = ' + nf(next) + ': 2 × ' + nf(last) + ' = ' + nf(exact) + '.'; wrong = [[4 * last, 'The steps doubled each time n doubled. They double once more.'], [last + (v[2] - v[1]), 'The steps double. They do not go up by a fixed amount: ' + nf(v[1] - v[0]) + ' was added, then ' + nf(v[2] - v[1]) + '.']]; }
    else {
      why = 'Each time n doubles, the steps grow about 4 times: O(n²). For n = ' + nf(next) + ': about 4 × ' + nf(last) + ' = ' + nf(4 * last) + (p.half ? '. The exact count is ' + nf(next) + ' × ' + nf(next - 1) + ' ÷ 2 = ' + nf(exact) + '.' : '.');
      wrong = [[2 * last, 'The steps grew about 4 times each time n doubled, not 2 times.'], [last * last, 'Squared would be O(2ⁿ). Here the steps grow about 4 times.']];
      if (p.half) more = { lo: 4 * last, hi: exact, step: 1, d: 'about ' + nf(4 * last) };   // steps are counted, so only a whole number is right
    }
    var growWrong = { one: [], log: [['double', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' is not double. Subtract instead of dividing: the same amount is added each time.'], ['stay the same', 'The steps do change: by the same small amount each time.']],
      line: [['grow 4 times', nf(v[1]) + ' ÷ ' + nf(v[0]) + ' is 2, not 4.'], ['go up by a fixed amount', 'From ' + nf(v[0]) + ' to ' + nf(v[1]) + ' adds ' + nf(v[1] - v[0]) + ', and the next doubling adds ' + nf(v[2] - v[1]) + '. The amount is not fixed.']],
      square: [['double', nf(v[1]) + ' ÷ ' + nf(v[0]) + ' is about 4, not 2.'], ['are squared', 'Squared would take ' + nf(v[0]) + ' to ' + nf(v[0] * v[0]) + '. The steps grow about 4 times.']] }[p.kind];
    var bigWrong = { one: [['O(n)', 'The steps never change, whatever n is.']], log: [['O(n)', 'O(n) would double when n doubles. Here a fixed amount is added.'], ['O(1)', 'O(1) would not change at all. Here the steps go up, by a fixed amount.']],
      line: [['O(n²)', 'O(n²) would grow 4 times when n doubles. Here the steps only double. The size of the numbers does not matter.'], ['O(log n)', 'O(log n) would add a fixed amount. Here the steps double.']],
      square: [['O(n)', 'O(n) would double when n doubles. Here the steps grow about 4 times.'], ['O(2ⁿ)', 'O(2ⁿ) would square the steps when n doubles. Here they grow about 4 times.']] }[p.kind];
    return { part: part('Program ' + name, [[pick('when n doubles, the steps', GROW, g.grow, growWrong), pick('Big O', BIGO, g.big, bigWrong)], { f: [num('steps for n = ' + nf(next), exact, wrong, more)], why: why }]), v: v };
  }
  kind('B2.4.1', {
    id: 'gostan', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the doubling test',
    list: (function () { // every two programs that grow in different ways, on short lists and on longer ones
      var progs = [], out = [];
      [1, 4, 12, 20, 50].forEach(function (k) { progs.push({ kind: 'one', k: k }); });
      [1, 3, 5].forEach(function (k) { progs.push({ kind: 'log', k: k }); });
      [1, 2, 5, 7].forEach(function (k) { progs.push({ kind: 'line', k: k }); });
      [true, false].forEach(function (half) { progs.push({ kind: 'square', half: half }); });
      progs.forEach(function (p) { progs.forEach(function (q) { if (p.kind !== q.kind) [0, 1].forEach(function (longer) { out.push([p, q, longer]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var prog = [c[0], c[1]], hasLog = c[0].kind === 'log' || c[1].kind === 'log', n0 = (hasLog ? [64, 128] : [50, 100])[c[2]];
      var sizes = [n0, 2 * n0, 4 * n0], next = 8 * n0;
      var p = mysteryPart('P', prog[0], sizes, next), q = mysteryPart('Q', prog[1], sizes, next);
      return {
        spec: { sizes: sizes, next: next, p: prog[0], q: prog[1] },
        stem: [P('Two programs were run on lists of three sizes, and their steps were counted. Their code is not shown.'),
          TABLE(['n', 'steps of program P', 'steps of program Q'], sizes.map(function (n, i) { return [nf(n), nf(p.v[i]), nf(q.v[i])]; }))],
        parts: [p.part, q.part]
      };
    }
  });

  var JOINED = {
    after: { lines: function () { return ['for dish in dishes:', '    compare(dish, "fruit")', 'for dish in dishes:', '    compare(dish, "agar-agar")']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 2, big: 'O(n)',
      say: function () { return 'The committee counts two dishes on a sheet of n dishes.'; }, sizes: [8, 15, 24, 40],
      yes: 'The loops run one after the other, so their steps are added. It is O(n).', no: 'There are two loops, so it is O(n²).',
      one: 'That is one walk of the sheet. The code walks it twice.', sq: 'The loops are not one inside the other. They run one after the other, so their steps are added.',
      why: 'The loops run one after the other, so their steps are added: n + n = 2n. Big O drops the 2.' },
    outer: { lines: function () { return ['for wanted in ["fruit", "agar-agar", "mee siam"]:', '    for dish in dishes:', '        compare(wanted, dish)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', c: 3, big: 'O(n)',
      say: function () { return 'The committee looks for three dishes on a sheet of n dishes.'; }, sizes: [8, 12, 25, 40],
      yes: 'The outer loop always turns 3 times, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: 'That is one walk of the sheet. There is a walk for each of the three dishes.', sq: 'Only the inner loop grows with n. The outer loop always turns 3 times.',
      why: 'The outer loop turns 3 times, however long the sheet is: 3 × n = 3n. Big O drops the 3.' },
    fixed: { lines: function (c) { return ['for floor in range(n):', '    for flat in range(' + c + '):', '        knock(floor, flat)']; }, what: 'knock', unit: 'knocks', of: 'n floors', big: 'O(n)',
      say: function (c) { return 'A block has n floors, and every floor has ' + c + ' flats. A volunteer knocks on every door.'; }, sizes: [5, 9, 15, 20, 30, 40],
      yes: 'The inner loop never grows with n, so it is O(n).', no: 'A loop inside a loop is always O(n²).',
      one: function (c) { return 'That is one knock on each floor. Every floor has ' + c + ' doors.'; }, sq: function (c) { return 'Only the outer loop grows with n. The inner loop always turns ' + c + ' times.'; },
      why: function (c) { return 'The inner loop always turns ' + c + ' times, however many floors there are: ' + c + ' × n = ' + c + 'n. Big O drops the ' + c + '.'; } },
    nested: { lines: function () { return ['for a in dishes:', '    for b in dishes:', '        compare(a, b)']; }, what: 'compare', unit: 'comparisons', of: 'n dishes', big: 'O(n²)',
      say: function () { return 'For every dish on a sheet of n dishes, the code walks the whole sheet again.'; }, sizes: [8, 10, 12, 20, 30],
      yes: 'For each of the n dishes the inner loop turns n times, so it is O(n²).', no: 'Each loop is O(n), so the two together are O(n).',
      why: 'The inner loop turns n times for each of the n dishes, so the steps are multiplied: n × n = n².' }
  };
  kind('B2.4.1', {
    id: 'joined', q: 5, land: 2, form: 'Can or not?', tag: 'how two loops are joined', keeps: 'what is counted: one step for each comparison or knock',
    list: (function () {
      var out = [], flats = [4, 6, 8, 10, 16, 20];
      ['after', 'outer', 'fixed', 'nested'].forEach(function (shape) { JOINED[shape].sizes.forEach(function (n, i) { out.push([shape, i % 2 === 0, n, flats[i % flats.length]]); }); });
      return out;
    })(),
    make: function (r, c) {
      var J = JOINED[c[0]], right = c[1], n = c[2], k = J.c || c[3], sq = c[0] === 'nested';
      var say = function (x) { return typeof x === 'function' ? x(k) : x; };
      var steps = sq ? n * n : k * n, forms = sq ? ['n^2', 'n*n', 'nxn', 'n**2'] : [k + 'n', k + '*n', 'n*' + k, k + 'xn', 'nx' + k].concat(k === 2 ? ['n+n'] : k === 3 ? ['n+n+n'] : []);
      var lines = J.lines(k);
      return {
        spec: { lines: lines, n: n, what: J.what, claim: right ? J.big : (sq ? 'O(n)' : 'O(n²)') },
        stem: [P(J.say(k)), LINES(lines)],
        parts: [part('Count the ' + J.unit, [[num('for n = ' + n, steps, sq
          ? [[2 * n, 'For each of the ' + n + ' dishes the inner loop turns ' + n + ' times. Multiply.'], [n * (n - 1) / 2, 'This inner loop starts at the first dish every time, so every dish meets every dish: n × n.'], [n * (n - 1), 'A dish is also compared with itself here: n × n.']]
          : [[n * n, say(J.sq)], [n, say(J.one)], [n + k, 'Multiply: ' + k + ' × ' + n + '.']])]]),
          part('For any n', [[text(J.unit + ' for ' + J.of, forms, sq ? [['2n', 'For each of the n dishes the inner loop turns n times. The steps are multiplied.'], ['n', 'That is one walk of the sheet. There are n walks.']]
            : [['n^2', say(J.sq)], ['n*n', say(J.sq)], ['n', say(J.one)], ['n+' + k, 'Multiply: ' + k + ' × n.']], sq ? 'n²' : k + 'n'),
            pick('its Big O', BIGO, J.big, sq ? [['O(n)', 'The steps are multiplied, not added: n × n.']] : [['O(n²)', say(J.sq)], ['O(1)', 'The steps grow when n grows.']])]]),
          part('A neighbour says: "' + (right ? J.yes : J.no) + '"', [[pick('can or not?', ['can', 'cannot'], right ? 'can' : 'cannot', [[right ? 'cannot' : 'can', 'Look at your own count: ' + (sq ? 'n²' : k + 'n') + '.']])]], { why: (right ? 'Can. ' : 'Cannot. ') + say(J.why) })]
      };
    }
  });

  // ===================== B2.4.2 Linear and binary search =====================
  function corridor(r, n) { // n flat numbers that go up, with some missing. None holds a 4 and none ends in 13, as on the book's corridor
    var base = r.pick([1, 2, 3, 5, 6, 7, 8, 9]) * 100, pool = [];
    for (var x = base + 1; x < base + 100 && pool.length < n + 12; x++) if (String(x).indexOf('4') < 0 && x % 100 !== 13) pool.push(x);
    var drop = r.sample(range(1, pool.length - 1), 6);
    return pool.filter(function (v, i) { return drop.indexOf(i) < 0; }).slice(0, n);
  }
  function aim(r, items, how) { // a target: a door of the corridor, or a number that is not there
    var n = items.length, gaps = [];
    for (var x = items[0] + 1; x < items[n - 1]; x++) if (items.indexOf(x) < 0) gaps.push(x);
    if (how === 'first') return items[0];
    if (how === 'last') return items[n - 1];
    if (how === 'middle') return items[Math.floor((n - 1) / 2)];
    if (how === 'missing' && gaps.length) return r.pick(gaps);
    if (how === 'below') return items[0] - r.int(1, 2);
    if (how === 'above' || how === 'missing') return items[n - 1] + r.int(1, 2);
    return items[r.int(0, n - 1)];
  }
  function traceTable(items, res, strict, cap) {
    var rows = res.steps.map(function (st, i) {
      return [String(i + 1), String(st.low), String(st.high), String(st.mid), String(items[st.mid]), st.act === 'found' ? 'found: return ' + st.mid : st.act === 'right' ? '`low = mid + 1`' : '`high = mid - 1`'];
    });
    if (res.index < 0) rows.push(['', String(res.low), String(res.high), '', '', (strict ? '`low < high` is false' : '`low` is above `high`') + ': return ' + MINUS + '1']);
    return TABLE(['read', '`low`', '`high`', '`mid`', '`items[mid]`', 'then'], rows, cap);
  }
  function readsUp(items, target) { // the indexes read if the middle were rounded up: a common slip
    var low = 0, high = items.length - 1, out = [], mid;
    while (low <= high && out.length < 40) {
      mid = Math.ceil((low + high) / 2);
      out.push(mid);
      if (items[mid] === target) break;
      if (items[mid] < target) low = mid + 1; else high = mid - 1;
    }
    return out;
  }
  function indexes(reads) { return (reads.length === 1 ? 'index ' : 'indexes ') + list(reads); }
  var FLAT_NOT_INDEX = 'The function returns the index of the door, not the flat number.';
  var NOT_NEAREST = 'The code does not return the nearest door. When the flat is not there, line 12 returns ' + MINUS + '1.';
  var DOORS_UP = 'The door numbers go up from left to right, and some numbers are missing.';
  function doorsRow(items) { return ROW(items, 'The corridor: ' + items.length + ' doors, with the index of each below it'); }

  kind('B2.4.2', {
    id: 'compare', q: 1, land: 1, form: 'Compare', tag: 'the search', keeps: 'the corridor and the target', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 16, 20]), items = corridor(r, n), target = aim(r, items, r.pick(['first', 'last', 'middle', 'in', 'in', 'in', 'missing', 'above']));
      var lin = SIMS.search.linear(items, target), bin = SIMS.search.binary(items, target), L = lin.reads.length, B = bin.reads.length, found = lin.index >= 0;
      var smaller = items.filter(function (x) { return x < target; }).length, usesOrder = 'Linear search does not use the order of the doors. It reads every door before it returns ' + MINUS + '1.';
      var options = ['linear search', 'binary search', 'the same number'], fewer = L < B ? options[0] : B < L ? options[1] : options[2];
      return {
        spec: { items: items, target: target },
        stem: [P('You are looking for flat **' + target + '**. ' + DOORS_UP + ' Each search reads one door at a time.'), doorsRow(items), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('Doors read before the search returns', [
          [num('linear search', L, found ? [[lin.index, 'Index ' + lin.index + ' is door number ' + (lin.index + 1) + ' from the left. Count the doors read, not the index.']] : [[smaller + 1, usesOrder], [smaller, usesOrder]])],
          [num('binary search', B, [[B - 1, 'Count one read for each value of `mid`, and include the last one.'], [B + 1, 'One too many. Count one read for each value of `mid`.'], B > 1 ? [1, 'Only the middle door is read first. Follow `low`, `high` and `mid` from there.'] : null])],
          [pick('fewer reads', options, fewer, [['binary search', 'Binary search is not the faster one for every flat. Compare your two counts.'], ['linear search', 'Compare your two counts.'], ['the same number', 'Compare your two counts.']])]
        ], { why: (found ? (lin.index === 0 ? 'Linear search reads door 0 and stops: 1 read.' : 'Linear search reads doors 0 to ' + lin.index + ': ' + L + ' reads.') : 'Linear search reads all ' + n + ' doors before it returns ' + MINUS + '1.') +
          ' Binary search reads ' + indexes(bin.reads) + ': ' + many(B, 'read', 'reads') + '.' + (L < B ? ' The flat is near the left-hand end, so linear search wins this time.' : '') })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'jumbled', q: 2, land: 1, form: 'Trace', tag: 'the order of the doors', keeps: 'the code, and a flat that is there', of: 60,
    make: function (r) {
      var items, tries = 0;
      do { items = r.shuffle(corridor(r, 8)); tries++; } while (sameList(items, sorted(items)) && tries < 20);
      var lost = items.filter(function (t) { return SIMS.search.binary(items, t).index < 0; }), lucky = items.filter(function (t) { return lost.indexOf(t) < 0; });
      var target = r.bool(0.8) && lost.length ? r.pick(lost) : lucky.length ? r.pick(lucky) : r.pick(items);
      var res = SIMS.search.binary(items, target), at = items.indexOf(target), gone = null;
      res.steps.forEach(function (st) { if (!gone && ((st.act === 'right' && at <= st.mid) || (st.act === 'left' && at >= st.mid))) gone = st; });
      var rule = ' Binary search may throw half away only when the doors are in order.';
      var why = res.index >= 0 ? 'It found the flat, by luck: every door that it read happened to send it the right way. On a jumbled corridor that cannot be trusted.' + rule
        : 'At index ' + gone.mid + ' it read ' + items[gone.mid] + ', which is ' + (gone.act === 'right' ? 'smaller' : 'bigger') + ' than ' + target + ', so it threw away the ' + (gone.act === 'right' ? 'left' : 'right') + '-hand side. Flat ' + target + ' was there, at index ' + at + '.' + rule;
      return {
        spec: { items: items, target: target },
        stem: [P('These eight doors are **not in order**, and the printed `binary_search` does not know that. It looks for flat **' + target + '**.'), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('What happens', [
          [num('`binary_search` returns', res.index, res.index < 0 ? [[at, 'The code does not read every door. Follow `low`, `high` and `mid`: it throws away the half that holds the flat.'], [target, FLAT_NOT_INDEX]] : [[-1, 'Follow the code. On this corridor it happens to reach the flat.'], [target, FLAT_NOT_INDEX]])],
          [num('flat ' + target + ' is really at index', at, [[at + 1, 'The first door has index 0.']])],
          [num('doors that `linear_search` reads to find it', at + 1, [[at, 'Index ' + at + ' is door number ' + (at + 1) + ' from the left.'], [8, 'Linear search stops as soon as it finds the flat.']])]
        ], { show: [traceTable(items, res)], why: why })]
      };
    }
  });

  var STRICT = { edits: [['while low <= high:', 'while low < high:']], java: [['while (low <= high) {', 'while (low < high) {']], cap: 'The sabotaged code: one character of line 4 is gone' };
  kind('B2.4.2', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one character of the code', keeps: 'the rest of the code', bug: true, of: 60,
    make: function (r) {
      var n = r.pick([4, 5, 6, 7, 8]), items = corridor(r, n), how = r.pick(['bites', 'bites', 'bites', 'safe', 'safe', 'missing']);
      var bites = items.filter(function (t) { return SIMS.search.binary(items, t, true).index < 0; }), safe = items.filter(function (t) { return bites.indexOf(t) < 0; });
      var target = how === 'bites' && bites.length ? r.pick(bites) : how === 'safe' && safe.length ? r.pick(safe) : how === 'missing' ? aim(r, items, 'missing') : r.pick(items);
      var bad = SIMS.search.binary(items, target, true), good = SIMS.search.binary(items, target);
      var why = good.index < 0 ? 'Flat ' + target + ' is not on the corridor, so both versions return ' + MINUS + '1. A test with a missing flat cannot show this fault.'
        : bad.index < 0 ? 'One door is left, index ' + bad.low + ', where `low` and `high` meet. With `<` the loop does not run for it, so the flat is never read.'
          : 'The flat is found at index ' + bad.index + ' while `low` is still below `high`. The fault shows only when the flat is the last door left.';
      return {
        spec: { items: items, target: target, edits: STRICT.edits },
        stem: [P('Line 4 of the printed code has `<=`. Here it has `<`. Both versions look for flat **' + target + '** on this corridor.'), doorsRow(items), CODE('binary_search', STRICT)],
        parts: [part('Looking for flat ' + target, [
          [num('the sabotaged code returns', bad.index, [bad.index < 0 ? [good.index, 'Follow the sabotaged loop to its end. When `low` and `high` are both ' + bad.low + ', is `low < high` still true?'] : [-1, 'On this search the flat is found while `low` is still below `high`. Trace it.'], [target, FLAT_NOT_INDEX]])],
          [num('the printed code returns', good.index, [[target, FLAT_NOT_INDEX], good.index >= 0 ? [-1, 'The printed code is correct, and the flat is on the corridor.'] : [good.low, NOT_NEAREST]])]
        ], { show: [traceTable(items, bad, true, 'The sabotaged code')], why: why })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'where', q: 4, land: 2, form: 'Trace', tag: 'where the target is', keeps: 'the code, and a corridor in order', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 15, 16]), items = corridor(r, n), target = aim(r, items, r.pick(['in', 'in', 'in', 'first', 'last', 'missing', 'missing', 'above', 'below']));
      var res = SIMS.search.binary(items, target), found = res.index >= 0, last = res.reads[res.reads.length - 1];
      return {
        spec: { items: items, target: target },
        stem: [P('Trace the printed `binary_search` for flat **' + target + '**. ' + DOORS_UP), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('Binary search for flat ' + target, [
          [seq('the indexes that it reads, in order', res.reads, [
            [res.reads.map(function (i) { return items[i]; }), 'Those are the flat numbers on the doors. This blank asks for the indexes: the values of `mid`.'],
            [readsUp(items, target), '`(low + high) // 2` rounds down. Check each value of `mid`.'],
            [res.reads.map(function (i) { return i + 1; }), 'The first door has index 0.']
          ])],
          [num('it returns', res.index, found ? [[target, FLAT_NOT_INDEX], [res.reads.length, 'That is the number of reads. The function returns the index at which it found the flat.'], [res.index + 1, 'The first door has index 0.']]
            : [[last, 'The loop ended with `low` above `high`: the flat is not there, and line 12 returns ' + MINUS + '1.'], [res.high, NOT_NEAREST], [res.low, NOT_NEAREST], [0, 'Index 0 is a real door. When the flat is not there, line 12 returns ' + MINUS + '1.']])]
        ], { show: [traceTable(items, res)] })]
      };
    }
  });

  function worst(n) { return SIMS.search.binary(range(0, n), n).reads.length; } // the target is bigger than every door
  kind('B2.4.2', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size of the list', keeps: 'the code; always the worst case',
    list: [8, 16, 31, 33, 50, 100, 127, 128, 129, 200, 250, 500, 1024, 2000, 5000, 100000, 500000],
    make: function (r, n) {
      var w1 = worst(n), w2 = worst(2 * n), left = [], x = n;
      while (x >= 1) { left.push(x); x = Math.floor(x / 2); }
      var chain = left.length > 9 ? list(left.slice(0, 3)) + ', ..., ' + list(left.slice(-3)) : list(left);
      return {
        spec: { n: n },
        stem: [P('A corridor has n doors in order. A search stops when it finds the flat, or when it is sure that the flat is not there.'), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('The most doors that a search can need to read', [
          [num('linear search, ' + nf(n) + ' doors', n, [[n / 2, 'That is the average for a flat that is there. The worst case is a flat at the far end, or one that is missing.'], [w1, 'That is binary search. Linear search reads the doors one after the other.']])],
          [num('binary search, ' + nf(n) + ' doors', w1, [[w1 - 1, 'After ' + (w1 - 1) + ' reads one door is still in play, and it must be read too.'], [Math.floor(n / 2), 'One read throws half of the corridor away. The next read halves what is left, and so on.'],
            [n, 'That is linear search. Each read of binary search throws half of the doors away.'], [w1 + 1, 'One too many. Write the number of doors still in play before each read: ' + nf(n) + ', ' + nf(Math.floor(n / 2)) + ' and so on, down to 1.']])],
          [num('binary search, ' + nf(2 * n) + ' doors', w2, [[2 * w1, 'Twice the doors is one more halving, so one more read.'], [w1, 'The first read of the longer corridor leaves ' + nf(n) + ' doors in play. Then the count goes on as before.']])]
        ], { why: 'In the worst case, the doors still in play before each read of binary search are ' + chain + '. That is ' + w1 + ' numbers, so ' + w1 + ' reads. A corridor of ' + nf(2 * n) + ' doors needs one read to get down to ' + nf(n) + ': ' + w2 + ' reads.' })]
      };
    }
  });

  var DOWN = { edits: [['items[mid] < target', 'items[mid] > target']], java: [['items[mid] < target', 'items[mid] > target']], cap: 'The code with line 8 changed. The printed code has `<` there' };
  kind('B2.4.2', {
    id: 'down', q: 6, land: 2, form: 'Zhng it', tag: 'the direction of the order', keeps: 'the algorithm', of: 60,
    make: function (r) {
      var n = r.pick([8, 10, 12, 16]), items = corridor(r, n).reverse(), target, plain, tries = 0;
      do { target = r.pick(items); plain = SIMS.search.binary(items, target); tries++; } while (plain.index >= 0 && tries < 6);
      var zh = SIMS.search.binary(items, target, false, true), at = items.indexOf(target), m = plain.steps[0], v = items[m.mid];
      var why = plain.index >= 0 ? 'By luck, the flat is the first door that it reads. For any other flat on this corridor it would go the wrong way.'
        : 'It reads index ' + m.mid + ', flat ' + v + '. ' + (v < target ? v + ' is smaller than ' + target + ', so it goes right, where the numbers are smaller still.' : v + ' is bigger than ' + target + ', so it goes left, where the numbers are bigger still.') + ' It never meets the flat.';
      return {
        spec: { items: items, target: target, edits: DOWN.edits },
        stem: [P('In this block the door numbers go **down** from left to right. You are looking for flat **' + target + '**.'), doorsRow(items), CODE('binary_search', DOWN)],
        parts: [part('The printed code, with `<` in line 8', [[num('it returns', plain.index, [[at, 'The printed code acts as if the numbers go up. After its first read it goes the wrong way.'], [target, FLAT_NOT_INDEX]])]], { why: why }),
          part('Zhng it: the code with `>` in line 8', [
            [seq('the indexes that it reads, in order', zh.reads, [[plain.reads, 'Those are the reads of the printed code. With `>` in line 8 it goes the other way after each read.'], [zh.reads.map(function (i) { return items[i]; }), 'Those are the flat numbers on the doors. This blank asks for the indexes.']])],
            [num('it returns', zh.index, [[-1, 'With `>` in line 8 the code goes towards the flat. Trace it to the end.'], [target, FLAT_NOT_INDEX]])]
          ], { show: [traceTable(items, zh, false, 'With `>` in line 8')] })]
      };
    }
  });

  kind('B2.4.2', {
    id: 'repeats', q: 7, land: 2, form: 'Predict', tag: 'repeated values', keeps: 'the code', of: 60,
    make: function (r) {
      var items, target, b, l, tries = 0, first, lastOne;
      do {
        var base = corridor(r, r.int(4, 6)), run = r.int(2, 4), at = r.int(0, base.length - 1);
        target = base[at];
        items = [];
        base.forEach(function (x, i) { for (var k = 0; k < (i === at ? run : 1); k++) items.push(x); });
        b = SIMS.search.binary(items, target);
        l = SIMS.search.linear(items, target);
        tries++;
      } while (b.index === l.index && tries < 4);
      first = items.indexOf(target);
      lastOne = items.lastIndexOf(target);
      var notLeft = 'Binary search stops at the first ' + target + ' that it reads. That need not be the one on the left, or the one on the right.';
      return {
        spec: { items: items, target: target },
        stem: [P('This list holds one number more than once: `items = [' + items.join(', ') + ']`. The target is **' + target + '**.'), ROW(items, 'The list, with the index of each item below it', 'items'), CODE('linear_search', { fold: true }), CODE('binary_search', { fold: true })],
        parts: [part('The index that each search returns', [
          [num('`binary_search`', b.index, [[first, notLeft], [lastOne, notLeft], [target, 'The function returns an index, not the number itself.']])],
          [num('`linear_search`', l.index, [[b.index, 'Linear search reads from the left and stops at the first match.'], [l.index + 1, 'The first item has index 0.']])]
        ], { why: 'Binary search reads ' + indexes(b.reads) + ' and stops at the first ' + target + ' that it meets. Linear search reads from the left, so it returns the first one, at index ' + l.index + '. Both answers are right: each is the index of a ' + target + '.' })]
      };
    }
  });

  // every whole flat number that makes the printed search read these indexes and return this: runs of [first, last]
  function fitting(items, reads, returned) {
    var top = items[items.length - 1] + 3, runs = [], t, res;
    for (t = 1; t <= top; t++) {
      res = SIMS.search.binary(items, t);
      if (res.index !== returned || !sameList(res.reads, reads)) continue;
      if (runs.length && runs[runs.length - 1][1] === t - 1) runs[runs.length - 1][1] = t; else runs.push([t, t]);
    }
    if (runs.length && runs[runs.length - 1][1] === top) runs[runs.length - 1][1] = 99999;   // no upper end
    return runs;
  }
  function runsSay(runs) {
    var says = runs.map(function (run) {
      if (run[1] === 99999) return 'any number above ' + (run[0] - 1);
      if (run[0] === 1 && run[1] > 1) return 'any number below ' + (run[1] + 1);
      if (run[0] === run[1]) return String(run[0]);
      return run[1] === run[0] + 1 ? run[0] + ' or ' + run[1] : 'any number from ' + run[0] + ' to ' + run[1];
    });
    return says.join(runs.every(function (run) { return run[0] === run[1]; }) ? ' or ' : ', or ');
  }
  kind('B2.4.2', {
    id: 'gostan', q: 9, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the code, and a corridor in order', of: 60,
    make: function (r) {
      var n, items, target, res, tries = 0;
      do {
        n = r.pick([8, 12, 15, 16]);
        items = corridor(r, n);
        target = aim(r, items, r.pick(['in', 'in', 'in', 'missing', 'missing', 'above', 'below']));
        res = SIMS.search.binary(items, target);
        tries++;
      } while (res.reads.length < 2 && tries < 50);
      var found = res.index >= 0, first = res.reads[0], lastDoor = items[res.reads[res.reads.length - 1]];
      var runs = fitting(items, res.reads, res.index), mine = runs.filter(function (run) { return target >= run[0] && target <= run[1]; })[0];
      var others = runs.filter(function (run) { return run !== mine; });
      var story = res.steps.map(function (st, i) {
        return 'index ' + st.mid + ' holds ' + items[st.mid] + (i === res.steps.length - 1 ? (found ? ', and it stopped there' : ', and no door was left to read after it')
          : st.act === 'right' ? ', and it went right, so the target is bigger' : ', and it went left, so the target is smaller');
      }).join('; ');
      var options = ['bigger than ' + items[first], 'smaller than ' + items[first]], bigger = target > items[first];
      var range2 = found ? null : { lo: mine[0], hi: mine[1], step: 1, d: runsSay(runs) };
      if (others.length) range2.also = others;
      return {
        spec: { items: items, reads: res.reads, returned: res.index },
        stem: [P('`binary_search` ran on this corridor. It read ' + (res.reads.length === 1 ? 'index' : 'indexes') + ' **' + list(res.reads) + '**, in that order, and then returned **' + nf(res.index) + '**. The target is not shown.'), doorsRow(items), CODE('binary_search', { fold: true })],
        parts: [part('After its first read', [[pick('the target is', options, options[bigger ? 0 : 1], [[options[bigger ? 1 : 0], 'Its second read was index ' + res.reads[1] + ', to the ' + (res.reads[1] > first ? 'right' : 'left') + ' of index ' + first + '.']])]]),
          part(found ? 'The target' : 'It returned ' + MINUS + '1, so the target is not on the corridor', [[num(found ? 'the target is flat' : 'one flat number that fits', target,
            found ? [[items[first], 'That is the first door that it read. It went on from there.'], [res.index, 'That is the index that it returned. Read the flat number on that door.']]
              : [[lastDoor, 'It read that door and did not stop, so that flat is not the target.']], range2)]],
            { why: 'In order: ' + story + '.' + (found ? ' The target is flat ' + target + '.' : ' The target is not ' + lastDoor + ', so that leaves ' + runsSay(runs) + '.' + (others.length ? ' The reads alone cannot say on which side of ' + lastDoor + ' it is.' : '')) })]
      };
    }
  });

  // ===================== B2.4.3 Bubble sort and selection sort =====================
  var SORTS = { bubble: 'bubble sort', selection: 'selection sort' };
  var SORT_CODE = { bubble: 'bubble_sort', selection: 'selection_sort' };
  function slippers(r, n) { return r.sample(range(24, 46), n); } // n pairs of slippers with different sizes
  function startRow(r, n, how) { // a row with a known kind of start
    var up = sorted(slippers(r, n)), i, t;
    if (how === 'backwards') return up.reverse();
    if (how === 'bigfirst') return [up[n - 1]].concat(up.slice(0, n - 1));
    if (how === 'smalllast') return up.slice(1).concat([up[0]]);
    if (how === 'oneswap') { i = r.int(0, n - 2); t = up[i]; up[i] = up[i + 1]; up[i + 1] = t; return up; }
    if (how === 'inorder') return up;
    do { up = r.shuffle(up); } while (sameList(up, sorted(up)));
    return up;
  }
  function pairsRow(row, cap) { return ROW(row, cap, 'pairs'); }
  function swapsIn(name, res, pass) { // the swaps of one pass
    return res.events.filter(function (e) { return e.pass === pass && e.yes && e.t === (name === 'bubble' ? 'look' : 'end'); }).length;
  }
  function firstSwapOnly(row) { // a walk that stops at its first swap: a common slip
    var a = row.slice(), t;
    for (var i = 0; i < a.length - 1; i++) if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; break; }
    return a;
  }
  function walkFromRight(row) { // one walk from the right, which carries the smallest pair to the front: a common mix-up
    var a = row.slice(), t;
    for (var i = a.length - 1; i > 0; i--) if (a[i] < a[i - 1]) { t = a[i]; a[i] = a[i - 1]; a[i - 1] = t; }
    return a;
  }
  function smallestToFront(row) { // the smallest pair moved to the front, with the others pushed along: not what a swap does
    var a = row.slice(), m = a.indexOf(Math.min.apply(null, a));
    a.splice(m, 1);
    return [row[m]].concat(a);
  }
  function permutations(a) {
    if (a.length <= 1) return [a];
    var out = [];
    a.forEach(function (x, i) { permutations(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
    return out;
  }
  var ONCE = 'Selection sort only remembers a place during its walk. It swaps at most once, after the walk.';
  var AT_END = 'That is the row at the very end.';

  kind('B2.4.3', {
    id: 'pass1', q: 1, land: 1, form: 'Compare', tag: 'the sort', keeps: 'the row; pass 1 only', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), row = startRow(r, n, 'mess'), b = SIMS.sorts.bubble(row), s = SIMS.sorts.selection(row), end = sorted(row);
      var bs = swapsIn('bubble', b, 1), ss = swapsIn('selection', s, 1);
      return {
        spec: { row: row },
        stem: [P('Pairs of slippers stand in a row outside the flat, and the numbers are their sizes. Each printed sort makes **one pass** over the row.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('The row after pass 1', [
          [seq('bubble sort', b.rows[0], [[s.rows[0], 'That is the row after pass 1 of selection sort.'], [end, AT_END + ' This is pass 1 only.'], [firstSwapOnly(row), 'A pass is one whole walk. Do not stop at the first swap: carry on to the end of the row.'],
            [walkFromRight(row), 'A pass of this bubble sort carries the biggest pair to the right-hand end. It does not bring the smallest pair to the front.']])],
          [seq('selection sort', s.rows[0], [[b.rows[0], 'That is the row after pass 1 of bubble sort.'], [end, AT_END + ' This is pass 1 only.'], [smallestToFront(row), 'Selection sort swaps the smallest pair with the pair in the first place. The pairs between them do not move.']])]
        ]),
        part('Swaps made in pass 1', [[num('bubble sort', bs, [[b.swaps, 'That is the count for the whole sort. This is pass 1 only.']]),
          num('selection sort', ss, [[bs, ONCE], ss === 0 ? [1, 'The smallest pair already stands in the first place, so line 8 finds nothing to swap.'] : null])]],
        { show: [TABLE(['', 'the row after pass 1', 'swaps'], [['bubble sort', b.rows[0].join(' '), String(bs)], ['selection sort', s.rows[0].join(' '), String(ss)]])],
          why: 'Bubble sort swapped neighbours and carried ' + end[n - 1] + ', the biggest pair, to the end. Selection sort looked for ' + end[0] + ', the smallest pair, and ' + (ss ? 'swapped it into the first place.' : 'found it in the first place already.') })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'passk', q: 2, land: 1, form: 'Trace', tag: 'the pass', keeps: 'the row and the sort', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), name = r.pick(['bubble', 'selection']), other = name === 'bubble' ? 'selection' : 'bubble', k = r.pick([2, 3]), row, res, tries = 0;
      do { row = startRow(r, n, 'mess'); res = SIMS.sorts[name](row); tries++; } while (sameList(res.rows[k - 2], sorted(row)) && tries < 20);
      var alt = SIMS.sorts[other](row), sw = swapsIn(name, res, k);
      var finds = res.events.filter(function (e) { return e.pass === k && e.t === 'look' && e.yes; }).length;
      return {
        spec: { row: row, sort: name, pass: k },
        stem: [P('Follow the printed `' + SORT_CODE[name] + '` on this row of slippers, pass by pass.'), pairsRow(row, 'The row at the start'), CODE(SORT_CODE[name], { fold: true })],
        parts: [part('Pass ' + k + ' of ' + SORTS[name], [
          [seq('the row after pass ' + k, res.rows[k - 1], [[res.rows[k - 2], 'That is the row after pass ' + (k - 1) + '. Walk once more.'], res.rows[k] ? [res.rows[k], 'That is the row after pass ' + (k + 1) + '. Stop one pass earlier.'] : null,
            [alt.rows[k - 1], 'That is the row after pass ' + k + ' of ' + SORTS[other] + '.'], [sorted(row), AT_END + ' Stop after pass ' + k + '.']])],
          [num('swaps made in pass ' + k, sw, name === 'selection'
            ? [[finds, ONCE], sw === 0 ? [1, 'The smallest pair that is left already stands in its place, so line 8 finds nothing to swap.'] : null]
            : [[res.swaps, 'That is the count for the whole sort.'], [n - k, 'That is the number of looks in pass ' + k + '. Count only the looks that end in a swap.']])]
        ], { show: [TABLE(['', 'the row', 'swaps'], range(1, k + 1).map(function (p) { return ['after pass ' + p, res.rows[p - 1].join(' '), String(swapsIn(name, res, p))]; }))] })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'small', q: 3, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the row; selection sort', of: 60,
    make: function (r) {
      var n = 5, row, res, ends, quiet, tries = 0;
      do { // one pass or two that swap nothing, and a row that is not yet in order after pass 2
        row = startRow(r, n, 'mess');
        res = SIMS.sorts.selection(row);
        ends = res.events.filter(function (e) { return e.t === 'end'; });
        quiet = ends.filter(function (e) { return !e.yes; }).length;
        tries++;
      } while ((quiet < 1 || quiet > 2 || sameList(res.rows[1], sorted(row))) && tries < 400);
      var alt = SIMS.sorts.bubble(row), up = sorted(row), passes = range(1, n);
      function before(k) { return k === 1 ? row : res.rows[k - 2]; }
      var smalls = passes.map(function (k) {
        var e = ends[k - 1], v = before(k)[e.j], rest = row.slice(e.i), stale = e.i + rest.indexOf(Math.min.apply(null, rest));   // stale: the answer of someone who still reads the row at the start
        return num('`small` in pass ' + k, e.j, [[v, '`small` holds an index, not a size. ' + v + ' stands at index ' + e.j + '.'],
          k > 1 && stale !== e.j ? [stale, 'That fits the row as it stood at the start. Earlier passes have changed it: use the row after pass ' + (k - 1) + '.'] : null]);
      });
      var swaps = passes.map(function (k) {
        var e = ends[k - 1], was = before(k), says = 'In pass ' + k + ', `small` is ' + e.j + ' and `i` is ' + e.i;
        return pick('pass ' + k + ' ends with', ['a swap', 'no swap'], e.yes ? 'a swap' : 'no swap', [e.yes
          ? ['no swap', says + '. They differ, so line 9 swaps ' + was[e.i] + ' and ' + was[e.j] + '.']
          : ['a swap', says + ', so line 8 skips the swap. ' + was[e.i] + ' is already in its place.']]);
      });
      function after(k) {
        return seq('the row after pass ' + k, res.rows[k - 1], [[res.rows[k - 2], 'That is the row after pass ' + (k - 1) + '. Walk once more.'], [res.rows[k], 'That is the row after pass ' + (k + 1) + '. Stop one pass earlier.'],
          [alt.rows[k - 1], 'That is the row after pass ' + k + ' of bubble sort.'], [up, AT_END + ' Stop after pass ' + k + '.']]);
      }
      return {
        spec: { row: row },
        stem: [P('Trace the printed `selection_sort` on this row of slippers by its variables. For `small`, write the value that it holds when the walk of the pass has ended, at line 8.'), pairsRow(row, 'The row at the start'), CODE('selection_sort', { fold: true })],
        parts: [part('Selection sort on this row, passes 1 to ' + (n - 1), [smalls, swaps, [after(2), after(3)]],
          { show: [TABLE(['pass', '`i`', '`small`', 'swap', 'the row after the pass'], passes.map(function (k) {
            var e = ends[k - 1], was = before(k);
            return [String(k), String(e.i), String(e.j), e.yes ? was[e.i] + ' and ' + was[e.j] : 'no swap', res.rows[k - 1].join(' ')];
          }))] })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'start', q: 5, land: 2, form: 'Predict', tag: 'the starting order', keeps: 'both sorts, and the number of pairs', of: 60,
    make: function (r) {
      var n = r.pick([5, 6, 7]), how = r.pick(['inorder', 'backwards', 'bigfirst', 'smalllast', 'oneswap', 'mess', 'mess', 'backwards', 'bigfirst', 'smalllast']), row = startRow(r, n, how);
      var b = SIMS.sorts.bubble(row), s = SIMS.sorts.selection(row), stop = SIMS.sorts.bubbleStop(row), most = n * (n - 1) / 2, terms = range(1, n).reverse().join(' + ');
      var noFlag = 'The printed sorts have no flag. They make every comparison, whatever the start.';
      return {
        spec: { row: row },
        stem: [P('Both printed sorts put this row of slippers in order. Guess first, then count.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('Swaps to put the row in order', [
          [num('bubble sort', b.swaps, [[s.swaps, 'That is the count for selection sort. Bubble sort moves a pair one place with each swap.'],
            how === 'backwards' ? [n - 1, 'Bubble sort swaps neighbours only. In a row that stands backwards, every size has every smaller size on its right: count them all.'] : [most, 'That is the count for a row that stands backwards. This row is not as bad.']])],
          [num('selection sort', s.swaps, [[b.swaps, 'That is the count for bubble sort. Selection sort swaps at most once in a pass, so never more than ' + (n - 1) + ' times.'], [n - 1, 'It swaps only in a pass where the smallest pair that is left is not yet in its place.']])]
        ]), part('Comparisons, whatever the start', [[num('by each sort, for ' + n + ' pairs', most, [[stop.looks, noFlag], [0, noFlag], [n - 1, 'That is pass 1 only. Add the passes: ' + terms + '.'],
          [n * n, 'Pass 1 makes ' + (n - 1) + ' comparisons, and each later pass makes one fewer.'], [b.swaps, 'Count the looks, not the swaps.']])]],
        { why: 'Count the times that a bigger size stands somewhere to the left of a smaller one: ' + b.swaps + '. Bubble sort repairs one of those with each swap. Selection sort swaps at most once in a pass: ' + s.swaps + ' here. Both make ' + terms + ' = ' + most + ' comparisons, because neither looks at how the row starts.' })]
      };
    }
  });

  // bubble sort with line 4 changed: the walk of pass p (counted from 0) makes looks(n, p) looks
  var WALKS = {
    far: { py: 'range(n - 1)', jv: 'i < n - 1', looks: function (n) { return n - 1; }, says: 'Every walk now goes to the end of the row.' },
    short: { py: 'range(n - 2 - p)', jv: 'i < n - 2 - p', looks: function (n, p) { return n - 2 - p; }, says: 'Every walk now stops one look earlier.' },
    past: { py: 'range(n - p)', jv: 'i < n - p', looks: function (n, p) { return n - p; } }
  };
  function bubbleWalks(row, looks) {
    var a = row.slice(), n = a.length, made = 0, t;
    for (var p = 0; p < n - 1; p++) {
      for (var i = 0; i < looks(n, p); i++) {
        if (i + 1 > n - 1) return { row: a, looks: made, stops: { pass: p + 1, i: i, index: i + 1 } };   // line 5 reads past the end of the row
        made++;
        if (a[i] > a[i + 1]) { t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }
      }
    }
    return { row: a, looks: made };
  }

  kind('B2.4.3', {
    id: 'walkend', q: 6, land: 2, form: 'Can or not?', tag: 'where each walk ends', keeps: 'the rest of bubble sort', of: 60,
    make: function (r) {
      var how = r.pick(['far', 'short']), w = WALKS[how], n = r.pick(how === 'far' ? [4, 5, 7, 8] : [4, 5, 6, 7]), row, up, tries = 0;
      do { row = startRow(r, n, 'mess'); up = sorted(row); tries++; } while (row[n - 1] === up[n - 1] && tries < 50);   // the biggest pair does not start in the last place
      var res = bubbleWalks(row, w.looks), most = n * (n - 1) / 2, ok = sameList(res.row, up), last = row[n - 1], edits = [['range(n - 1 - p)', w.py]];
      var walks = 'There are still n ' + MINUS + ' 1 = ' + (n - 1) + ' walks, and each one now makes ' + (n - 1) + ' looks.';
      var terms = range(0, n - 1).map(function (p) { return w.looks(n, p); }).filter(function (x) { return x > 0; }).join(' + ');
      return {
        spec: { row: row, edits: edits },
        stem: [P('A classmate changes line 4 of `bubble_sort`. ' + w.says + ' The changed code runs on this row of slippers.'), pairsRow(row, 'The row at the start'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('The changed code on this row', [
          [pick('does the row come out in order?', ['yes', 'no'], ok ? 'yes' : 'no', [ok
            ? ['no', 'The extra looks compare pairs that are already in place. Nothing is swapped wrongly.']
            : ['yes', 'No walk reaches the last place now, so ' + last + ' stays there. The biggest size, ' + up[n - 1] + ', belongs in that place.']])],
          [num('comparisons made on these ' + n + ' pairs', res.looks, how === 'far'
            ? [[most, 'That is the count of the printed code. Without `- p`, a later walk is no shorter than the first one.'], [n * (n - 1), walks], [n * n, walks]]
            : [[most, 'That is the count of the printed code. Each walk is now one look shorter.'], [most - 1, 'Every walk loses a look, not only the first one.']])]
        ], { why: how === 'far'
          ? 'Each of the ' + (n - 1) + ' walks now makes ' + (n - 1) + ' looks: ' + (n - 1) + ' × ' + (n - 1) + ' = ' + res.looks + '. The ' + (res.looks - most) + ' extra looks compare pairs that are already in place, so they never swap.'
          : 'The walks now make ' + terms + (n > 3 ? ' = ' + res.looks : '') + ' looks. None of them reaches the last place, so ' + last + ' never moves. The row comes out as ' + res.row.join(', ') + '.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'toofar', q: 7, land: 2, form: 'Sabo', tag: 'one number in line 4', keeps: 'the rest of bubble sort', bug: true,
    list: [4, 5, 7, 8, 10, 12, 20, 50, 100],
    make: function (r, n) {
      var w = WALKS.past, s = bubbleWalks(range(0, n), w.looks).stops, edits = [['range(n - 1 - p)', w.py]], early = 'The very first walk already goes one look too far.';
      return {
        spec: { n: n, edits: edits },
        stem: [P('Another classmate decides that the `- 1` in line 4 of `bubble_sort` is a typing slip, and deletes it. Sabo this version: follow it on any row of **' + n + ' pairs**. It stops with an error.'),
          CODE('bubble_sort', { edits: edits, java: [['i < n - 1 - p', w.jv]], cap: 'The changed line is marked' })],
        parts: [part('Where the changed code stops, on a row of ' + n + ' pairs', [
          [num('it stops in pass', s.pass, [[2, early], [n - 1, early], [n, early]]),
            num('when `i` is', s.i, [[n, 'The walk stops when `i` is ' + (n - 1) + '. That is when line 5 reads `a[i + 1]`, which is `a[' + n + ']`.'],
              [n - 2, 'When `i` is ' + (n - 2) + ', line 5 reads `a[' + (n - 1) + ']`. That is the last pair, and it is still in the row.']])],
          [num('the index that line 5 cannot read', s.index, [[n - 1, 'Index ' + (n - 1) + ' is the last one in a row of ' + n + ' pairs, and line 5 can read it. Line 5 also reads `a[i + 1]`.']])]
        ], { why: 'A row of ' + n + ' pairs has the indexes 0 to ' + (n - 1) + '. In pass 1 the walk now goes on until `i` is ' + (n - 1) + ', and line 5 reads `a[i + 1]`, which is `a[' + n + ']`. No pair stands there. Python stops with an IndexError, and Java with an ArrayIndexOutOfBoundsException.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'flag', q: 8, land: 2, form: 'Like that also can?', tag: 'one flag', keeps: 'the walks of bubble sort', of: 60,
    make: function (r) {
      var n = r.pick([5, 6]), how = r.pick(['inorder', 'oneswap', 'bigfirst', 'smalllast', 'mess', 'mess', 'backwards', 'oneswap', 'bigfirst', 'smalllast']), row = startRow(r, n, how);
      var st = SIMS.sorts.bubbleStop(row), b = SIMS.sorts.bubble(row), most = n * (n - 1) / 2;
      var per = range(1, st.passes + 1).map(function (p) { return swapsIn('bubble', b, p); }), looks = range(1, st.passes + 1).map(function (p) { return n - p; });
      var quiet = per[per.length - 1] === 0;   // the last pass made no swap, so the flag ended the sort
      return {
        spec: { row: row },
        stem: [P('`bubble_sort_stop` is bubble sort with a flag. It returns after a pass that made no swap.'), pairsRow(row, 'The row at the start'), CODE('bubble_sort_stop', { mark: [4, 8, 9, 10], jmark: [4, 10, 13, 14, 15], cap: 'The lines of the flag are marked' })],
        parts: [part('`bubble_sort_stop` on this row', [
          [num('passes made', st.passes, [[0, 'It must walk once to learn that nothing needs a swap.'], quiet ? [st.passes - 1, 'After its last swap it needs one more pass, with no swap at all, before it can stop.'] : null,
            st.passes < n - 1 ? [n - 1, 'The flag lets it stop early here. Find the first pass with no swap.'] : [1, 'A swap in a pass means that it must walk again.']])],
          [num('comparisons made', st.looks, [[most, 'That is the count without the flag. Add only the passes that were made.'], [st.passes, 'Each pass makes several comparisons: ' + (n - 1) + ' in pass 1, then one fewer each time.'], [st.swaps, 'Count the looks, not the swaps.']])]
        ], { why: 'Swaps in each pass: ' + per.join(', ') + '. ' + (quiet ? 'Pass ' + st.passes + ' made no swap, so the flag stayed `False` and the function returned.' : 'Every pass made a swap, so the flag never stopped it early.') +
          ' Comparisons: ' + looks.join(' + ') + (looks.length > 1 ? ' = ' + st.looks : '') + '.' })]
      };
    }
  });

  kind('B2.4.3', {
    id: 'gostan', q: 10, p: 'a', land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'two passes of one sort', of: 60,
    make: function (r) {
      var row, b, s, name, up, shown, ok, tries = 0;
      do { // the second row must carry the mark of one sort only
        row = startRow(r, 6, 'mess');
        b = SIMS.sorts.bubble(row);
        s = SIMS.sorts.selection(row);
        up = sorted(row);
        name = r.pick(['bubble', 'selection']);
        shown = (name === 'bubble' ? b : s).rows[1];
        ok = !sameList(b.rows[1], s.rows[1]) && !sameList(b.rows[2], s.rows[2]) && !sameList(shown, up) &&
          (name === 'bubble' ? !(shown[0] === up[0] && shown[1] === up[1]) : !(shown[4] === up[4] && shown[5] === up[5]));
        tries++;
      } while (!ok && tries < 300);
      var res = name === 'bubble' ? b : s, other = name === 'bubble' ? s : b, otherName = name === 'bubble' ? 'selection' : 'bubble';
      return {
        spec: { row: row, shown: shown },
        stem: [P('One of the two printed sorts made **two passes** over the first row of slippers and left the second row.'), pairsRow(row, 'The row at the start'), pairsRow(shown, 'The row after two passes'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('Which sort made the second row?', [[pick('the sort', ['bubble sort', 'selection sort'], SORTS[name],
          [[SORTS[otherName], 'Two passes of bubble sort put the two biggest pairs in place at the right-hand end. Two passes of selection sort put the two smallest pairs in place in front. Which do you see?']])]],
        { why: name === 'bubble' ? 'The two biggest pairs, ' + up[4] + ' and ' + up[5] + ', stand in place at the right-hand end, and the two smallest are not both in place in front. Two passes of bubble sort do that.'
          : 'The two smallest pairs, ' + up[0] + ' and ' + up[1] + ', stand in place in front, and the two biggest are not both in place at the end. Two passes of selection sort do that.' }),
        part('One more pass of the same sort', [[seq('the row after pass 3', res.rows[2], [[other.rows[2], 'That is pass 3 of the other sort.'], [shown, 'That is the row after pass 2. Walk once more.'], [up, AT_END + ' One more pass only.']])]])]
      };
    }
  });

  kind('B2.4.3', {
    id: 'own', q: 10, p: 'b', land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'both sorts',
    list: (function () { // for rows of four and of five: each pair of counts that some row gives, with the rows that give it
      var out = [];
      [4, 5].forEach(function (n) {
        var seen = {};
        permutations(range(1, n + 1)).forEach(function (p) { var sw = SIMS.swaps(p), key = sw.bubble + '/' + sw.selection; (seen[key] = seen[key] || []).push(p); });
        Object.keys(seen).forEach(function (key) {
          var bs = +key.split('/')[0], ss = +key.split('/')[1];
          if (bs >= 2 && !(n === 4 && bs === 3 && ss === 1)) out.push([n, bs, ss, seen[key]]);   // not the book's own, and not the ones with a single swap
        });
      });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], bs = c[1], ss = c[2], up = sorted(slippers(r, n)), example = r.pick(c[3]).map(function (x) { return up[x - 1]; }), word = n === 4 ? 'four' : 'five';
      return {
        spec: { n: n, want: { bubble: bs, selection: ss }, example: example },
        stem: [P('Make a row of your own. The page runs both printed sorts on it and counts their swaps.'), CODE('bubble_sort', { fold: true }), CODE('selection_sort', { fold: true })],
        parts: [part('A row of ' + word + ' sizes on which bubble sort makes exactly ' + many(bs, 'swap', 'swaps') + ' and selection sort exactly ' + many(ss, 'swap', 'swaps'),
          [[{ k: 'own', l: 'your row of ' + word + ' sizes', n: n, sim: 'swaps', want: { bubble: bs, selection: ss }, tell: 'On your row, bubble sort makes {bubbleSays} and selection sort makes {selectionSays}.', a: example.map(String), d: 'one that works: ' + example.join(', ') }]],
          { why: 'Bubble sort makes one swap each time a bigger size stands somewhere to the left of a smaller one, so the row needs exactly ' + bs + ' of those. Selection sort swaps once in every pass where the smallest pair that is left is not yet in its place.' })]
      };
    }
  });

  var COUNT = { 2: 'two', 3: 'three', 5: 'five', 10: 'ten' };
  kind('B2.4.3', {
    id: 'topk', q: 13, p: 'b', land: 3, form: 'Predict', tag: 'how much must be in order', keeps: 'selection sort',
    list: (function () {
      var out = [];
      [100, 200, 400, 500, 800, 1000].forEach(function (n) { [2, 3, 5, 10].forEach(function (k) { if (!(n === 1000 && k === 3)) out.push([n, k]); }); });   // not the book's own
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], k = c[1], some = k * (n - 1) - k * (k - 1) / 2, full = n * (n - 1) / 2;
      var terms = k <= 3 ? range(1, k + 1).map(function (p) { return nf(n - p); }).join(' + ') : nf(n - 1) + ' + ' + nf(n - 2) + ' + … + ' + nf(n - k);
      var edits = [['range(n - 1)', 'range(' + k + ')'], ['a[j] < a[small]', 'a[j] > a[small]']];
      return {
        spec: { n: n, top: k, edits: edits },
        stem: [P('An arcade machine keeps the score of every game of the day, in no order. At closing time it shows only the **' + COUNT[k] + ' best scores**. Today there were **' + nf(n) + ' games**.'),
          P('The machine uses `selection_sort` with two lines changed. Each pass now finds the biggest score that is left, and the sort stops after ' + COUNT[k] + ' passes.'),
          CODE('selection_sort', { edits: edits, java: [['i < n - 1', 'i < ' + k], ['a[j] < a[small]', 'a[j] > a[small]']], cap: 'The two changed lines are marked' })],
        parts: [part('Comparisons for ' + nf(n) + ' games', [
          [num('the ' + COUNT[k] + ' passes', some, [[k * (n - 1), 'Each pass is one look shorter than the last: ' + terms + '.'],
            [k * n, 'A pass over ' + nf(n) + ' scores makes ' + nf(n - 1) + ' comparisons, and each pass is one look shorter than the last.']])],
          [num('the full sort', full, [[n * n, 'The passes get shorter: ' + nf(n - 1) + ' + ' + nf(n - 2) + ' + … + 1, which is ' + nf(n) + ' × ' + nf(n - 1) + ' ÷ 2.'],
            [n * (n - 1), 'Each two scores are compared once: ' + nf(n) + ' × ' + nf(n - 1) + ' ÷ 2.']])]
        ], { why: terms + ' = ' + nf(some) + '. The full sort makes ' + nf(full) + ' comparisons, about ' + nf(Math.round(full / some)) + ' times as many, and the machine shows the same ' + COUNT[k] + ' scores.' })]
      };
    }
  });

  // ===================== B2.4.4 Recursion: functions that call themselves =====================
  var PRINTS = { lunch: { base: 'makan!', first: 'take off tier', last: 'put back tier' }, wash: { base: 'water off', first: 'wash floor', last: 'take sign' } };
  function lastWord(s) { return s.split(' ').pop(); }
  kind('B2.4.4', {
    id: 'where', q: 1, land: 1, form: 'Compare', tag: 'where the print sits', keeps: 'the base case and the call',
    list: [2, 4, 5, 6, 7],
    make: function (r, n) {
      var down = SIMS.calls.off(n).map(lastWord), up = SIMS.calls.back(n).map(lastWord);
      return {
        spec: { n: n },
        stem: [P('`off` and `back` are the same except for one thing: where the `print` stands.'), CODE('off', { mark: [4], cap: '`off`: print, then call' }), CODE('back', { mark: [5], cap: '`back`: call, then print' })],
        parts: [part('The numbers that each prints, in order', [
          [seq('`off(' + n + ')`', down, [[up, 'In `off` the print stands before the call, so the biggest number is printed first.'], [down.concat(['0']), '`off(0)` returns at once. It prints nothing.']])],
          [seq('`back(' + n + ')`', up, [[down, 'In `back` the print stands after the call. Every call waits for the calls below it, so the smallest number is printed first.'], [['0'].concat(up), '`back(0)` returns at once. It prints nothing.']])]
        ]),
        part('Before `back(' + n + ')` prints its first line', [[num('calls made so far', n + 1, [[n, 'Count `back(0)` too: it is called, prints nothing and returns.'], [1, 'No call prints until the calls below it have returned. Count them all.'], [0, 'A line is printed by a call, and that call waited for others first.']])]],
          { why: '`back(' + n + ')` calls `back(' + (n - 1) + ')`, and so on down to `back(0)`: ' + (n + 1) + ' calls. Only then does `back(1)` print the first line.' })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'pile', q: 3, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code',
    list: (function () {
      var out = [];
      ['lunch', 'wash'].forEach(function (fn) { [3, 4].forEach(function (n) { range(1, 2 * n + 2).forEach(function (k) { out.push([fn, n, k]); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], k = c[2], res = SIMS.calls[fn](n), line = res.lines[k - 1], texts = res.lines.map(function (x) { return x.text; }), options = r.shuffle(texts);
      var coming = k > n + 1, flipped = coming ? line.text.replace(/\d+$/, String(n + 1 - line.by)) : null;   // a line printed on the way back up, and the same line counted from the top
      return {
        spec: { fn: fn, n: n, line: k },
        stem: [P('`' + fn + '(' + n + ')` prints ' + (2 * n + 1) + ' lines. Follow the calls down, and then back up.'), CODE(fn, { fold: true })],
        parts: [part('Line ' + k + ' of what `' + fn + '(' + n + ')` prints', [
          [pick('line ' + k + ' is', options, line.text, [flipped ? [flipped, 'On the way back up, the last call to wait is the first to go on. So the line with 1 comes first.'] : null,
            [texts[k - 2], 'That is line ' + (k - 1) + '.'], [texts[k], 'That is line ' + (k + 1) + '.']])],
          [num('printed by the call `' + fn + '` of', line.by, coming ? [[0, '`' + fn + '(0)` printed "' + PRINTS[fn].base + '" and returned. This line comes from a call that was waiting.'], [n + 1 - line.by, 'On the way back up, the last call to wait is the first to go on.']] : [[k, 'The first call is `' + fn + '(' + n + ')`, and each call after it has a number that is 1 smaller.']]),
          num('calls on the pile at that moment', line.pile.length, [[line.pile.length - 1, 'Count the call that prints the line too.'], coming ? [n + 1, 'Some calls have returned by now, and a call that returns leaves the pile.'] : null, [k, 'Count the calls that have started and have not yet returned.']])]
        ], { show: [TABLE(['line', 'printed', 'by', 'the pile, from the first call up'], res.lines.map(function (x, i) { return [String(i + 1), x.text, '`' + fn + '(' + x.by + ')`', x.pile.join(', ')]; }))] })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: (function () {
      var out = [], big = [300, 600, 800, 2000, 3000, 8000];
      [4, 6, 7, 8, 9, 12, 15, 20, 30, 40, 60, 100].forEach(function (n, i) { out.push([i % 2 ? 'wash' : 'lunch', n, big[i % big.length]]); });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], m = c[2], res = SIMS.calls[fn](n), fits = m < 1000, options = ['finishes', 'stops with a RecursionError'];
      var need = 'Its pile ' + (fits ? 'grows to ' : 'would need ') + nf(m + 1) + ' calls.';
      return {
        spec: { fn: fn, n: n, big: m },
        stem: [P(fn === 'lunch' ? 'A tingkat has **' + n + ' tiers**. `lunch(' + n + ')` takes it apart and puts it back.' : 'A block has **' + n + ' floors**. `wash(' + n + ')` washes it from the top floor down, and takes the signs on the way back up.'), CODE(fn, { fold: true })],
        parts: [part('`' + fn + '(' + n + ')`: the counts', [
          [num('calls made', res.calls, [[n, 'Count the call with 0 too. It is the base case, and it prints "' + PRINTS[fn].base + '".'], [2 * n + 1, 'That is the number of lines. Count the calls.']])],
          [num('lines printed', res.lines.length, [[2 * n, 'Each of the ' + n + ' calls above the base case prints two lines, and the base case prints one more.'], [n + 1, 'That is the number of calls. Each call above the base case prints two lines.'], [2 * n + 2, 'The base case prints one line only.']])],
          [num('the tallest pile of calls', res.pile, [[n, 'Count the call with 0 too. While it runs, all the others wait below it.'], [1, 'Every call waits for the call that it made, so the calls pile up.'], [2 * n + 1, 'That is the number of lines. The pile holds calls.']])]
        ], { why: 'The calls go from ' + n + ' down to 0: ' + (n + 1) + ' calls. Each prints two lines, and the base case prints one: 2 × ' + n + ' + 1 = ' + (2 * n + 1) + '. While the base case runs, every call is on the pile: ' + (n + 1) + '.' }),
        part('A much bigger one. Python lets about 1,000 calls wait at one time', [[pick('`' + fn + '(' + m + ')`', options, options[fits ? 0 : 1], [[options[fits ? 1 : 0], need + ' Is that under the limit?']])]],
          { why: need + (fits ? ' That is under the limit.' : ' Python stops it when about 1,000 are waiting, long before the base case.') })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'first', q: 6, land: 2, form: 'Can or not?', tag: 'the first call', keeps: 'the tingkat and its three lines',
    list: [['==', 1, 0], ['==', 1, -1], ['==', 1, 3], ['==', 1, -3], ['==', 2, 6], ['==', 2, 5], ['==', 2, 8], ['==', 2, 7], ['==', 2, 1], ['==', 3, 9], ['==', 3, 7], ['==', 3, 8], ['==', 3, 6],
      ['<=', 1, -2], ['<=', 1, 3], ['<=', 2, 5], ['<=', 2, 7], ['<=', 2, 6], ['<=', 3, 7], ['<=', 3, 8], ['<=', 3, 10]],
    make: function (r, c) {
      var test = c[0], step = c[1], v = c[2], edits = [], java = [], args = [], n = v, stops = false;
      if (test === '<=') { edits.push(['if n == 0:', 'if n <= 0:']); java.push(['if (n == 0) {', 'if (n <= 0) {']); }
      if (step > 1) { edits.push(['lunch(n - 1)', 'lunch(n - ' + step + ')']); java.push(['lunch(n - 1);', 'lunch(n - ' + step + ');']); }
      while (args.length < 60) { args.push(n); if (test === '<=' ? n <= 0 : n === 0) { stops = true; break; } n -= step; }
      var four = args.slice(0, 4), options = ['it stops by itself', 'it never reaches the base case'], above = four.filter(function (x) { return x > 0; });
      var why = stops ? (args.length === 1 ? '`n` is ' + nf(v) + ', and the test in line 2 is true at once: one call.' : 'The values of `n` go ' + list(args) + '. The test in line 2 is true for ' + nf(args[args.length - 1]) + ', so it stops after ' + args.length + ' calls.')
        : 'The values of `n` go ' + list(four) + ' and on down. None of them is exactly 0, so the test in line 2 is never true. Python stops it with a RecursionError when about 1,000 calls are waiting.';
      return {
        spec: { edits: edits, first: v },
        stem: [P((edits.length ? 'This is `lunch` with ' + (edits.length === 1 ? 'one line' : 'two lines') + ' changed.' : 'This is `lunch` as the book prints it.') + ' Someone calls **`lunch(' + v + ')`**.'),
          CODE('lunch', edits.length ? { edits: edits, java: java, cap: edits.length === 1 ? 'The changed line is marked' : 'The changed lines are marked' } : {})],
        parts: [part('Follow `lunch(' + v + ')`', [
          [seq('the values of `n` in its first four calls, or in all of them if it makes fewer', four, [step > 1 ? [[v, v - 1, v - 2, v - 3], 'Line 6 now takes ' + step + ' away each time.'] : null,
            !stops && above.length && above.length < 4 ? [above, 'The test `n == 0` is not true for ' + above[above.length - 1] + ', so that call goes on and makes another.'] : null, [four.slice(1), 'Start with the first call: `n` is ' + nf(v) + '.']])],
          [pick('then', options, options[stops ? 0 : 1], [[options[stops ? 1 : 0], stops ? 'Write the values of `n` until the test in line 2 is true.' : 'Write the values of `n`: ' + list(four) + ' and so on. Is one of them exactly 0?']])]
        ], { why: why })]
      };
    }
  });

  // The three lines of the recursive case in every order but the printed one, which is ACB: A and B print, and C is the call
  var ORDERS = ['ABC', 'BAC', 'BCA', 'CAB', 'CBA'];
  function reordered(fn, n, order) { // what fn(n) prints with its three lines in that order
    var w = PRINTS[fn], out = [];
    (function go(k) {
      if (k === 0) { out.push(w.base); return; }
      order.split('').forEach(function (line) { if (line === 'C') go(k - 1); else out.push((line === 'A' ? w.first : w.last) + ' ' + k); });
    })(n);
    return out;
  }
  kind('B2.4.4', {
    id: 'order', q: 7, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the same three lines',
    list: (function () {
      var out = [];
      [['lunch', 2], ['wash', 2], ['lunch', 3], ['wash', 3]].forEach(function (f) {
        ORDERS.forEach(function (x, i) {
          ORDERS.slice(i + 1).forEach(function (y) { if (!(f[0] === 'lunch' && f[1] === 2 && x === 'ABC' && y === 'CAB')) out.push([f[0], f[1], x, y]); });   // not the book's own pair
        });
      });
      return out;
    })(),
    make: function (r, c) {
      var fn = c[0], n = c[1], flip = r.bool(), orders = flip ? [c[3], c[2]] : [c[2], c[3]], w = PRINTS[fn], places = ['first', 'second', 'third'];
      var outs = orders.map(function (o) { return reordered(fn, n, o); });
      function read(name, order, lines) { // one output, read backwards: where the call stood, and which print stood before the other
        var at = order.indexOf('C'), base = lines.indexOf(w.base), front = order.replace('C', '').charAt(0) === 'A' ? w.first : w.last, other = front === w.first ? w.last : w.first;
        var where = base === 0 ? 'is the first line' : base === lines.length - 1 ? 'is the last line' : 'stands in the middle';
        var so = at === 0 ? 'So every call called again before it printed anything.' : at === 2 ? 'So every call finished its two prints before it called.' : 'So every call printed one line, called, and printed its other line after that call came back.';
        var hint = 'In ' + name + ', "' + w.base + '" ' + where + '. ' + so;
        return {
          f: [pick(name + ': the call was the', places, places[at], places.filter(function (p) { return p !== places[at]; }).map(function (p) { return [p, hint]; })),
            pick(name + ': of the two prints, the first in the code was', [w.first, w.last], front, [[other, 'Find the two lines of one call, such as the two that end in ' + n + '. The one that is printed first stands first in the code.']])],
          why: name + ': "' + w.base + '" ' + where + ', so the call was the ' + places[at] + ' of the three lines. "' + front + ' ' + n + '" is printed before "' + other + ' ' + n + '", so that print stood before the other.'
        };
      }
      var X = read('X', orders[0], outs[0]), Y = read('Y', orders[1], outs[1]);
      return {
        spec: { fn: fn, n: n, x: outs[0], y: outs[1] },
        stem: [P('Gostan means reverse. The three marked lines of `' + fn + '` were put in another order, and `' + fn + '(' + n + ')` printed X. A third order printed Y. Work back to the code.'),
          CODE(fn, { mark: [5, 6, 7], jmark: [6, 7, 8], cap: 'The three lines of the recursive case, in the order of the book' }),
          TABLE(['X', 'Y'], outs[0].map(function (line, i) { return [line, outs[1][i]]; }), 'What `' + fn + '(' + n + ')` printed')],
        parts: [part('The order of the three lines', [{ f: X.f }, { f: Y.f }], { why: X.why + ' ' + Y.why })]
      };
    }
  });

  kind('B2.4.4', {
    id: 'echo', q: 10, land: 3, form: 'Translate', tag: 'the data', keeps: 'a base case and a smaller problem',
    list: ['LIFT', 'WAIT', 'KEYS', 'RAIN', 'COMING', 'DINNER', 'MAKAN', 'UP', 'HOME', 'STAIRS'],
    make: function (r, w) {
      var res = SIMS.calls.echo(w), n = w.length, cut = range(0, n).map(function (i) { return w.slice(0, n - i); });
      return {
        spec: { word: w },
        stem: [P('A toy echo in the stairwell: each time the word comes back, it has lost its first letter. In Python, `word[1:]` is the word without its first letter.'), CODE('echo')],
        parts: [part('What `echo("' + w + '")` does', [
          [seq('the lines that it prints, in order', res.lines, [[cut, '`word[1:]` is the word without its first letter. The last letter stays.'], [res.lines.slice().reverse(), 'The print stands before the call, so the whole word is printed first.'], [w.split(''), 'Each call prints the whole word that it was given, not one letter.']])],
          [num('calls made', res.calls, [[n, 'Count the last call too: `echo("")` is made, prints nothing and returns.'], [n - 1, 'There is a call for each line, and one more: `echo("")`, the base case.']])]
        ], { why: 'Each call prints its word, then calls `echo` with the first letter gone. `echo("")` is the base case, so ' + n + ' letters need ' + (n + 1) + ' calls.' })]
      };
    }
  });

  // ===================== B2.4.5 Tracing recursive algorithms =====================
  var CANS = 'Ten empties pay for one more can, and that can is returned too. `more(empties)` returns how many more cans a heap of empties pays for in the end.';
  function moreTable(calls, need) { // the worked table of the calls of more, with what each returns
    var d = need || 10, back = [0], rows = [], i, tail = need ? ', ' + need : '';
    for (i = calls.length - 2; i >= 0; i--) back.unshift(Math.floor(calls[i] / d) + back[0]);
    calls.forEach(function (e, j) {
      var name = '`more(' + e + tail + ')`';
      if (j === calls.length - 1) rows.push([name, '', '', 'the base case: no call', '0']);
      else rows.push([name, String(Math.floor(e / d)), String(e % d), '`more(' + calls[j + 1] + tail + ')`', Math.floor(e / d) + ' + ' + back[j + 1] + ' = ' + back[j]]);
    });
    return { table: TABLE(['the call', 'cans from this trip', 'empties left over', 'it asks', 'it returns'], rows), back: back };
  }
  function noLeftovers(e, d) { // the calls if the empties left over were thrown away: a common slip
    var out = [e];
    while (e >= d) { e = Math.floor(e / d); out.push(e); }
    return out;
  }
  var LEFT_OVER = 'The empties left over go back in with the new cans: the next call is `more(cans + empties % 10)`.';
  var FIRST_TRIP = 'That is the first trip only. The cans from that trip become empties too.';

  kind('B2.4.5', {
    id: 'trips', q: 1, land: 1, form: 'Compare', tag: 'what is added on the way up', keeps: 'the calls',
    of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.6) ? r.int(100, 999) : r.int(1000, 4999); } while ([365, 730, 1000].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), trips = m.calls.length - 1, cans = m.calls.slice(0, -1).map(function (x) { return Math.floor(x / 10); });
      return {
        spec: { empties: e, edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']] },
        stem: [P(CANS), P('`trips` is `more` with one change in its last line. Both make the same calls.'),
          CODE('more', { edits: [['def more(empties):', 'def trips(empties):'], ['return cans + more(cans + empties % 10)', 'return 1 + trips(cans + empties % 10)']],
            java: [['static int more(int empties) {', 'static int trips(int empties) {'], ['return cans + more(cans + empties % 10);', 'return 1 + trips(cans + empties % 10);']], cap: '`trips`: the last line adds 1' }), CODE('more', { fold: true })],
        parts: [part('For ' + nf(e) + ' empties', [
          [num('`more(' + e + ')` returns', m.value, [[trips, 'That is `trips`. `more` adds the cans of each trip on the way up.'], [Math.floor(e / 10), FIRST_TRIP], [sum(noLeftovers(e, 10).slice(1)), LEFT_OVER]])],
          [num('`trips(' + e + ')` returns', trips, [[m.calls.length, 'The base case returns 0, not 1. Count only the calls that go to the machine.'], [m.value, 'That is `more`. `trips` adds 1 on the way up, not the cans.'], [trips - 1, 'Each call that is not the base case adds 1. Count them: ' + list(m.calls.slice(0, -1)) + '.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties. `more` adds the cans of each trip: ' + cans.join(' + ') + ' = ' + m.value + '. `trips` adds 1 for each call that is not the base case: ' + many(trips, 'trip', 'trips') + ' to the machine.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'sums', q: 2, land: 1, form: 'Trace', tag: 'how the trace is kept', keeps: 'the code', of: 60,
    make: function (r) {
      var e;
      do { e = r.bool(0.7) ? r.int(100, 999) : r.int(1000, 3999); } while ([365, 730, 1000, 128].indexOf(e) >= 0);
      var m = SIMS.calls.more(e), t = moreTable(m.calls), plain = noLeftovers(e, 10);
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('The calls of `more(' + e + ')`', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, LEFT_OVER], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.'], [m.calls.slice(1), 'Start with the first call: ' + nf(e) + ' empties.']])],
          [num('`more(' + e + ')` returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / 10), FIRST_TRIP], [m.calls.length, 'That is the number of calls. Add the cans of each trip.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'size', q: 5, land: 2, form: 'Predict', tag: 'the size', keeps: 'the code',
    list: [100, 200, 500, 2000, 10000, 20000, 50000, 100000, 500000, 10000000],
    make: function (r, e) {
      var m = SIMS.calls.more(e), big = SIMS.calls.more(10 * e), c = m.calls.length, c10 = big.calls.length, cans = m.calls.slice(0, -1).map(function (x) { return nf(Math.floor(x / 10)); });
      return {
        spec: { empties: e },
        stem: [P(CANS), CODE('more', { fold: true })],
        parts: [part('`more(' + e + ')`: ' + nf(e) + ' empties', [
          [num('it returns', m.value, [[e / 10, FIRST_TRIP], [e / 10 + e / 100, 'Go on: those cans become empties too, until fewer than 10 are left.']])],
          [num('calls made', c, [[c - 1, 'Count the last call too. It is the base case.'], [m.value, 'That is the number of cans. Count the calls: one for each trip, and one for the base case.']])]
        ], { why: 'The calls have ' + list(m.calls) + ' empties: ' + c + ' calls. The cans add up: ' + cans.join(' + ') + ' = ' + nf(m.value) + '.' }),
        part('Ten times as many empties: `more(' + 10 * e + ')`', [[num('calls made', c10, [[10 * c, 'Ten times the empties is not ten times the calls. Each call works on about a tenth of the empties of the call before it.'], [c, 'One more trip is needed to bring ' + nf(10 * e) + ' empties down to ' + nf(e) + '.']])]],
          { why: 'Each call works on about a tenth of the empties of the call before it. Ten times the empties is ' + (c10 - c === 1 ? 'one more call' : (c10 - c) + ' more calls') + ', so the pile of calls stays short.' })]
      };
    }
  });

  var NEED = { edits: [['def more(empties):', 'def more(empties, need):'], ['empties < 10', 'empties < need'], ['empties // 10', 'empties // need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    java: [['static int more(int empties) {', 'static int more(int empties, int need) {'], ['empties < 10', 'empties < need'], ['empties / 10', 'empties / need'], ['more(cans + empties % 10)', 'more(cans + empties % need, need)']],
    cap: '`more` with a second input: `need` empties pay for one can' };
  kind('B2.4.5', {
    id: 'need', q: 6, land: 2, form: 'Zhng it', tag: 'a second input', keeps: 'the rule',
    list: (function () { // every heap of 12 to 60 empties that takes three to six calls, but not the book's own
      var out = [];
      [3, 4, 5, 6, 8].forEach(function (d) { range(12, 61).forEach(function (e) { var c = SIMS.calls.more(e, d).calls.length; if (c >= 3 && c <= 6 && !(e === 30 && d === 5)) out.push([e, d]); }); });
      return out;
    })(),
    make: function (r, c) {
      var e = c[0], d = c[1], m = SIMS.calls.more(e, d);
      var t = moreTable(m.calls, d), plain = noLeftovers(e, d);
      return {
        spec: { empties: e, need: d, edits: NEED.edits },
        stem: [P('A smaller can costs **' + d * 10 + ' cents** with the deposit, so ' + d + ' empties pay for one. `more` gets a second input, `need`, for that number.'), CODE('more', NEED)],
        parts: [part('`more(' + e + ', ' + d + ')`: ' + e + ' empties, and ' + d + ' empties pay for one can', [
          [seq('the number of empties in each call, in order', m.calls, [[plain, 'The empties left over go back in with the new cans: the next call has `cans + empties % need` empties.'], [m.calls.slice(0, -1), 'Count the last call too. It is the base case, and it returns 0.']])],
          [num('it returns', m.value, [[sum(plain.slice(1)), 'You left out the empties that were left over. They join the new cans for the next trip.'], [Math.floor(e / d), FIRST_TRIP], [SIMS.calls.more(e).value, 'That is the answer when 10 empties pay for a can. Here `need` is ' + d + '.']])]
        ], { show: [t.table] })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'gostan', q: 8, land: 2, form: 'Gostan', tag: 'the direction of the question', keeps: 'the code; 10 empties a can', of: 60,
    make: function (r) {
      var e, m, back;
      do { e = r.int(100, 999); m = SIMS.calls.more(e); back = SIMS.chain([e]).says.split(', ').map(Number); }
      while (m.calls.length < 3 || m.calls.length > 4 || e === 365 || e === 730 || back.join() === '0,1,12');   // not the book's own
      var top = back[back.length - 1], below = back[back.length - 2], cans = top - below;
      var fits = range(cans * 10, cans * 10 + 10).filter(function (x) { return SIMS.chain([x]).says === back.join(', '); });
      var run = fits.length === 10 ? 'for every one of them' : fits.length === 1 ? 'only for ' + fits[0] : fits[fits.length - 1] - fits[0] === fits.length - 1 ? 'for ' + fits[0] + ' to ' + fits[fits.length - 1] : 'for ' + list(fits);
      return {
        spec: { back: back, example: e },
        stem: [P(CANS), P('`more` was called with a number of empties that is not shown. On the way up, its calls returned **' + back.slice(0, -1).join(', ') + ' and then ' + top + '**.'), CODE('more', { fold: true })],
        parts: [part('The first trip to the machine', [[num('cans from the first trip', cans, [[top, 'That is everything, from all the trips. Take away what the call below sent back.'], [below, 'That is what the call below sent back. The first call added its own cans to it.']])]],
          { why: 'The first call returns its own cans plus what the call below sent back: ' + top + ' ' + MINUS + ' ' + below + ' = ' + cans + '.' }),
        part('The first call', [[{ k: 'own', l: 'one first call that fits: `more` of', n: 1, sim: 'chain', want: { says: back.join(', ') }, tell: '`more({x})` sends back {says} on the way up.', a: [String(e)], d: 'one that works: ' + e }]],
          { why: many(cans, 'can needs', 'cans need') + ' ' + cans * 10 + ' to ' + (cans * 10 + 9) + ' empties. The calls below must send back ' + back.slice(0, -1).join(' and then ') + ', and that happens ' + run + '.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'side', q: 9, land: 3, form: 'Why like that?', tag: 'the job', keeps: 'a base case and a smaller problem', of: 60,
    make: function (r) {
      var a, b, s, t;
      do {
        a = r.int(8, 60);
        b = r.int(6, 60);
        if (r.bool(0.75) && a < b) { t = a; a = b; b = t; }
        s = SIMS.calls.side(a, b);
      } while (a === b || s.calls.length < 4 || s.calls.length > 6 || (a === 21 && b === 15) || (s.value === 1 && !r.bool(0.2)));
      var c = s.calls, swapped = a < b;
      return {
        spec: { a: a, b: b },
        stem: [P('A tray of agar-agar is ' + a + ' cm by ' + b + ' cm. The cook wants square pieces of one size, as large as possible, with nothing left over. `side(' + a + ', ' + b + ')` returns the side of those squares.'), CODE('side')],
        parts: [part('The calls of `side(' + a + ', ' + b + ')`', [
          [seq('the second call: `side` of', c[1], [[[c[1][1], c[1][0]], 'The order matters: the next call is `side(b, a % b)`.'], swapped ? [[a, b], 'When `a` is smaller than `b`, `a % b` is `a` itself. So the first call only swaps the two numbers.'] : [[b, a - b], '`%` gives what is left after dividing, not after taking away once.']])],
          [seq('the third call: `side` of', c[2], [[[c[2][1], c[2][0]], 'The order matters: the next call is `side(b, a % b)`.'], [c[1], 'That is the second call.']])],
          [num('calls made in all', c.length, [[c.length - 1, 'Count the last call too. In it `b` is 0, and it is the base case.']]), num('it returns', s.value, [[0, 'The base case returns `a`. In the last call `b` is 0, and `a` is the answer.'], [c[c.length - 2][0], 'In that call `b` is not 0 yet, so it makes one more call.']])]
        ], { show: [TABLE(['the call', '`a % b`', 'then'], c.map(function (x, i) { return ['`side(' + x[0] + ', ' + x[1] + ')`', x[1] === 0 ? '' : String(x[0] % x[1]), x[1] === 0 ? '`b` is 0: return ' + x[0] : 'call `side(' + c[i + 1][0] + ', ' + c[i + 1][1] + ')`']; }))],
          why: 'Every call hands the answer of the next call back unchanged, so the answer of the last call is the answer of them all: ' + s.value + '. The second input gets smaller each time, so it must reach 0.' })]
      };
    }
  });

  kind('B2.4.5', {
    id: 'tree', q: 10, land: 3, form: 'Like that also can?', tag: 'the shape of the calls', keeps: 'a base case and a smaller problem',
    list: (function () {
      var out = [];
      range(3, 7).forEach(function (d) { range(1, d).forEach(function (t) { if (!(d === 4 && t === 2)) out.push([d, t]); }); });
      return out;
    })(),
    make: function (r, c) {
      var d = c[0], t = c[1], p = SIMS.calls.plates(d, t), v = p.value;
      return {
        spec: { dishes: d, take: t },
        stem: [P('At the cai png stall there are ' + d + ' dishes today, and you take ' + t + '. `plates(' + d + ', ' + t + ')` counts the different plates. One call makes two calls, so the calls form a tree.'), CODE('plates', { fold: true })],
        parts: [part('The tree of `plates(' + d + ', ' + t + ')`', [
          [num('it returns', v, [[d * t, 'Follow the code: the answer is the sum of the two calls below, all the way down to the base cases.'], [p.calls, 'That is the number of calls. Add up what the calls return.']])],
          [num('calls that are a base case', v, [[p.calls, 'That counts every call. Count only the ones that return 1 at line 3.'], [2, 'Line 2 has two tests, and many calls pass one of them.']])],
          [num('calls made in all', p.calls, [[v, 'That counts the base cases only. Count the calls above them too.'], [2 * v, 'One fewer. Above ' + v + ' base cases stand ' + (v - 1) + ' calls that each made two calls.']])]
        ], { why: 'Every base case returns 1, and the 1s are added on the way up. So the answer, ' + v + ', is also the number of base cases. Each of the other calls makes two calls, and that gives ' + v + ' ' + MINUS + ' 1 = ' + (v - 1) + ' of them: ' + p.calls + ' calls in all.' })]
      };
    }
  });

  // ===================== B2.1.1 Variables, data types and scope =====================
  // The answers of B2.1 are worked out by the few lines beside each kind, and tools/fresh_answers.py runs the Python itself.
  function pyFloat(x) { return Number.isInteger(x) ? x + '.0' : String(x); }   // a decimal, as Python prints it
  function pr(code) { return '`print(' + code + ')`'; }
  var COPY = 'Line 2 copied the value that `price` held at that moment. After that the two names are separate, so line 3 changes `price` only.';

  kind('B2.1.1', {
    id: 'ops', q: 1, land: 1, form: 'Predict', tag: 'the type of the operands', keeps: 'the symbols `+`, `*`, `/`, `//` and `%`', of: 60,
    make: function (r) {
      var a = r.int(2, 9), b, t = r.int(2, 4), k = r.pick([2, 4, 5, 8]), n, whole = r.bool(0.3);
      do { b = r.int(2, 9); } while (b === a);
      do { n = r.int(11, 49); } while ((n % k === 0) !== whole || (n === 23 && k === 4));
      var full = Math.floor(n / k), rest = n % k, q = n / k, joined = String(a) + b, rep = new Array(t + 1).join(String(a));
      var e = [a + ' + ' + b, '"' + a + '" + "' + b + '"', a + ' * ' + t, '"' + a + '" * ' + t, n + ' / ' + k, n + ' // ' + k, n + ' % ' + k];
      var repeats = 'Text times a number repeats the text: ' + t + ' copies of "' + a + '".';
      var div = whole
        ? said(pr(e[4]), pyFloat(q), [[String(q), '`/` always gives a decimal in Python, also when nothing is left over. It prints ' + pyFloat(q) + '.']])
        : num(pr(e[4]), q, [[full, '`/` keeps the part after the point. `//` is the one that drops it.'], [rest, 'That is what is left over. `/` divides, and keeps the part after the point.']]);
      return {
        spec: { exprs: e },
        stem: [P('Predict what each line prints. The last three lines pack **' + n + ' mooncakes** into boxes of ' + k + ': `//` gives the full boxes and `%` gives the rest.')],
        parts: [
          part('Numbers and text', [
            [num(pr(e[0]), a + b, [[Number(joined), 'These are two numbers, so `+` adds them.']]),
              held(pr(e[1]), joined, [[String(a + b), 'The quotes make these two pieces of text. Between two pieces of text, `+` joins. It does not add.']])],
            [num(pr(e[2]), a * t, [[Number(rep), 'These are two numbers, so `*` multiplies them.']]),
              held(pr(e[3]), rep, [[String(a * t), repeats], [String(a) + t, repeats]])]
          ]),
          part('Packing ' + n + ' mooncakes into boxes of ' + k, [
            [div],
            [num(pr(e[5]), full, [[rest, 'That is what is left over. `//` gives the number of full boxes.'], whole ? null : [Math.ceil(q), '`//` does not round up. It drops the part after the point.']]),
              num(pr(e[6]), rest, [[full, 'That is the number of full boxes. `%` gives what is left over.'], whole ? [k, 'Every box is full, so nothing is left over.'] : null])]
          ], { why: many(full, 'full box holds', 'full boxes hold') + ' ' + full * k + ' mooncakes, and ' + n + ' ' + MINUS + ' ' + full * k + ' = ' + rest + ' left over.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'assign', q: 3, land: 1, form: 'Trace', tag: 'what `=` does', keeps: 'three names and five lines', of: 60,
    make: function (r) {
      var p = r.pick([48.5, 52.5, 56.5, 62.5, 66.5, 74.5, 78.5, 84.5]), up = r.bool(0.6), d = r.int(2, 6), b = r.int(2, 6);
      var last = r.pick([['boxes + boxes', b + b], ['boxes + 1', b + 1], ['boxes * 3', b * 3]]), p2 = up ? p + d : p - d;
      var code = edited(PY.early, [['68.80', p.toFixed(2)], ['price + 4', 'price ' + (up ? '+' : '-') + ' ' + d], ['boxes = 2', 'boxes = ' + b], ['boxes + boxes', last[0]]]).lines;
      return {
        spec: { lines: code },
        stem: [P('Before Friday a box costs $' + p.toFixed(2) + '. After Friday it costs $' + d + (up ? ' more' : ' less') + ', and the host wants to remember the early price. Python shows ' + p.toFixed(2) + ' as ' + p + '.'), LINES(code)],
        parts: [
          part('After lines 2 and 3', [[
            num('after line 2: `price`', p), num('after line 2: `early`', p),
            num('after line 3: `price`', p2, [[p, 'Line 3 works out `price ' + (up ? '+' : '-') + ' ' + d + '` and gives the result back to `price`.']]),
            num('after line 3: `early`', p, [[p2, COPY]])
          ]]),
          part('After lines 4 and 5', [[
            num('after line 4: `boxes`', b),
            num('after line 5: `boxes`', last[1], [[b, 'Line 5 works out `' + last[0] + '` with the old value, ' + b + ', and gives the result back to `boxes`.']]),
            num('after line 5: `price`', p2, [[p, 'Lines 4 and 5 do not touch `price`. It still holds what line 3 gave it.']]),
            num('after line 5: `early`', p, [[p2, COPY]])
          ]], { why: '`early` got its value once, on line 2, and no later line gives it another: it stays at ' + p + '. A name changes only when a line gives it a new value.' })
        ]
      };
    }
  });

  var CLEAN = range(1, 12).filter(function (x) { return String(x * 68.8).length <= 5; });   // boxes whose cost at $68.80 prints with one decimal
  kind('B2.1.1', {
    id: 'shadow', q: 5, land: 2, form: 'Sabo', bug: true, tag: 'line 4 of the tally', keeps: 'the tally, and the helper\'s `total = 0` on line 4', of: 60,
    make: function (r) {
      var s = r.pick([0, 0, 6, 10, 12, 20]), b = r.pick(CLEAN), a, cost = pyFloat(b * 68.8), edits = [];
      do { a = r.int(1, 9); } while (a === b || (s === 0 && a === 2 && b === 4));
      if (s) edits.push(['total = 0', 'total = ' + s]);
      edits.push(['global total', 'total = 0'], ['first = add(2)', 'first = add(' + a + ')'], ['second = add(4)', 'second = add(' + b + ')']);
      var code = edited(PY.tally, edits).lines;
      return {
        spec: { lines: code },
        stem: [P('A helper wants the `global` line gone, and writes `total = 0` as line 4. ' + (s ? 'Before this program runs, ' + s + ' boxes are ordered already: see line 1. ' : '') + 'Then two orders come in, for ' + many(a, 'box', 'boxes') + ' and for ' + many(b, 'box', 'boxes') + '. The program runs to the end, and no message appears.'), LINES(code, null, [4])],
        parts: [
          part('What the program prints now', [[seq('it prints', [s, cost], [
            [[s + a + b, cost], 'That is what the book\'s version prints. Line 4 now makes a new `total` inside `add`, and line 11 prints the one outside.'],
            b !== s ? [[b, cost], 'That `total` lived inside the last call of `add`, and it is gone. Line 11 prints the `total` of line 1.'] : null,
            s ? [[0, cost], 'Line 4 gives 0 to a `total` inside `add`. The `total` of line 1 still holds ' + s + '.'] : null
          ])]]),
          part('While `add(' + b + ')` runs', [[
            pick('line 6 changes the `total` that is', ['local', 'global'], 'local', [['global', 'Line 4 gives `total` a value inside `add`, and no `global` line stands before it. So Python makes a local `total`, and line 6 changes that one.']]),
            num('when this call ends, the local `total` is', b, [[a + b, 'Each call starts again: line 4 sets the local `total` to 0.'], s ? [s + b, 'The local `total` starts at 0 on line 4. It never sees the ' + s + ' of line 1.'] : null, [0, 'Line 6 adds the boxes of this call to it.']])
          ]]),
          part('With `global total` on line 4, as the book prints it', [[num('the total that line 11 prints', s + a + b, [[s, 'With the `global` line, line 6 changes the `total` of line 1, and both orders are added.'], s ? [a + b, 'The total starts at ' + s + ', on line 1.'] : null])]],
            { why: 'The total should be ' + (s ? s + ' + ' : '') + a + ' + ' + b + ' = ' + (s + a + b) + '. The helper\'s version prints ' + s + ' with no message, and that is worse than an error: nobody is told that the total is wrong.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'cents', q: 7, land: 2, form: 'Why like that?', tag: 'the type of the price', keeps: 'a price, and a number of boxes',
    list: (function () {
      var out = [];
      [6880, 5490, 7230, 4510, 3860, 8640, 5920].forEach(function (pc) {
        range(3, 10).forEach(function (n) { if (String(n * (pc / 100)).length > 8 && !(pc === 6880 && n === 3)) out.push([n, pc]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var n = c[0], pc = c[1], price = (pc / 100).toFixed(2), cost = n * pc, ugly = String(n * (pc / 100));
      var m = r.pick([5, 10, 20].filter(function (x) { return (x * pc) % 100 < 10; })), cost2 = m * pc, d2 = Math.floor(cost2 / 100), c2 = cost2 % 100;
      return {
        spec: { n: n, m: m, cents: pc, prints: ugly },
        stem: [P(n + ' boxes at $' + price + ' cost $' + (cost / 100).toFixed(2) + '. But with `price = ' + price + '`, the line `print(' + n + ' * price)` prints `' + ugly + '`. A computer keeps a decimal in binary, and most decimals do not fit exactly. So the host keeps the price in cents: `price = ' + pc + '`.')],
        parts: [
          part('The cost in cents', [[num('`' + n + ' * price` is exactly', cost, [[cost / 100, 'The price is in cents now, so the cost is in cents too.']])]]),
          part('To show the money, with `cost = ' + n + ' * price`', [[
            num('`cost // 100`: dollars', Math.floor(cost / 100), [[cost % 100, 'That is what is left over. `// 100` gives the whole dollars.']]),
            num('`cost % 100`: cents', cost % 100, [[Math.floor(cost / 100), 'That is the whole dollars. `% 100` gives the cents that are left over.']])
          ]], { why: nf(cost) + ' cents are ' + nf(Math.floor(cost / 100)) + ' whole dollars, and ' + cost % 100 + ' cents are left over. Whole numbers are kept exactly, so nothing is rounded.' }),
          part('Another order, of ' + m + ' boxes: `cost` is ' + nf(cost2), [[
            num('`cost % 100`: cents', c2, [[d2, 'That is the whole dollars. `% 100` gives the cents that are left over.']]),
            held('`str(dollars) + "." + str(cents)` gives', d2 + '.' + c2, [[d2 + '.0' + c2, '`str(' + c2 + ')` is one character. Nothing puts a second digit after the point.'], [String(d2), 'The point and the cents are joined on, also when the cents are ' + c2 + '.']])
          ]], { why: 'The money should read ' + d2 + '.0' + c2 + '. `str(' + c2 + ')` gives one character, so a digit is missing. Question 11 of the book asks for the change that puts it right.' })
        ]
      };
    }
  });

  kind('B2.1.1', {
    id: 'battery', q: 9, land: 3, form: 'Trace', tag: 'the setting', keeps: 'a global that a function reads', of: 60,
    make: function (r) {
      var rate = r.pick([4, 5, 6, 8]), bat = r.pick([60, 65, 70, 75, 85, 90, 95, 100]), m1, m2;
      do { m1 = r.int(11, 58); } while (m1 % rate === 0);
      do { m2 = r.int(11, 58); } while (Math.floor(m2 / rate) === Math.floor(m1 / rate));
      var d1 = Math.floor(m1 / rate), d2 = Math.floor(m2 / rate);
      var code = edited(PY.battery, [['= 80', '= ' + bat], ['// 5', '// ' + rate], ['play(32)', 'play(' + m1 + ')']]).lines.concat(['print(play(' + m2 + '))']);
      return {
        spec: { lines: code },
        stem: [P('A game uses 1 percent of a phone\'s battery for every ' + rate + ' minutes of play. A classmate adds line 10, to play once more.'), LINES(code, null, [10])],
        parts: [
          part('During `play(' + m1 + ')`', [[
            num('`drain`', d1, [[Math.round(m1 / rate), '`//` drops the part after the point. It does not round up.'], [m1 % rate, 'That is what is left over. `//` gives how many times ' + rate + ' goes into ' + m1 + '.']]),
            num('`left`', bat - d1, [[bat - m1, '1 percent goes for every ' + rate + ' minutes, not for every minute. Take `drain` away.'], [d1, 'That is `drain`. Line 5 takes it away from `battery`.']])
          ]]),
          part('What line 9 prints', [[seq('it prints', [bat, bat - d1], [
            [[bat - d1, bat - d1], 'Line 5 reads `battery` and gives it no new value. The global still holds ' + bat + '.'],
            [[bat, d1], 'The call returns `left`, not `drain`.']
          ])]]),
          part('What line 10 prints', [[num('it prints', bat - d2, [[bat - d1 - d2, 'The first call did not change `battery`. Every call starts from ' + bat + '.'], [d2, 'That is `drain` for this call. The call returns `left`.']])]],
            { why: '`play` reads the global `battery` and never gives it a new value, so it holds ' + bat + ' for every call: ' + bat + ' ' + MINUS + ' ' + d2 + ' = ' + (bat - d2) + '. The function has no `global` line, and it needs none to read.' })
        ]
      };
    }
  });

  var PYOPS = ['+', '-', '*', '/', '//', '%', '**'];
  function pyOp(op, a, b) { // what Python prints for two whole numbers above 0
    if (op === '+') return String(a + b);
    if (op === '-') return String(a - b);
    if (op === '*') return String(a * b);
    if (op === '/') return pyFloat(a / b);
    if (op === '//') return String(Math.floor(a / b));
    if (op === '%') return String(a % b);
    return String(Math.pow(a, b));
  }
  var OPSAY = { '+': 'adds', '-': 'takes away', '*': 'multiplies', '/': 'divides and always gives a decimal', '//': 'divides and drops the part after the point', '%': 'gives what is left over after dividing', '**': 'raises to a power' };
  kind('B2.1.1', {
    id: 'gostan', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the operators of question 1', of: 60,
    make: function (r) {
      var gap = function (line, prints, pool, forms, wrong, why) {
        return { spec: { line: 'print(' + line + ')', prints: prints, pool: pool }, row: [pr(line), '`' + prints + '`'], f: words(pr(line) + ' printed `' + prints + '`', forms, wrong, forms.map(function (x) { return '`' + x + '`'; }).join(' or ')), why: why };
      };
      // a piece of text
      var a = r.int(2, 9), b = r.int(2, 9), t = r.int(2, 4), w = r.pick(['ha', 'ho', 'la', 'wa', 'ok', 'na', 'yo']), g1;
      if (r.bool()) g1 = gap('___ + "' + b + '"', String(a) + b, 'text', ['"' + a + '"', "'" + a + "'"],
        [[String(a), 'Without quotes, ' + a + ' is a number, and a number cannot be joined to text: Python stops with a `TypeError`. Put it in quotes.'], ['"' + a + b + '"', 'The line joins "' + b + '" to the missing piece. The piece is the part before it.']],
        '`+` joined two pieces of text, so the missing piece is the text `"' + a + '"`, in quotes.');
      else g1 = gap('___ * ' + t, new Array(t + 1).join(w), 'text', ['"' + w + '"', "'" + w + "'"],
        [[w, 'Without quotes, Python takes ' + w + ' for the name of a variable, and there is none. Put it in quotes.'], ['"' + new Array(t + 1).join(w) + '"', 'The line repeats the missing piece ' + t + ' times. The piece is one copy.']],
        'Text times ' + t + ' repeats the text ' + t + ' times, so the missing piece is `"' + w + '"`, in quotes.');
      // a function
      var c = r.int(2, 9), d = r.int(2, 9), word = r.pick(['mooncake', 'lotus', 'yolk', 'pastry', 'baked']), f = r.pick(['int', 'str', 'len']), g2;
      if (f === 'int') g2 = gap('___("' + c + '") + ' + d, String(c + d), 'function', ['int', 'eval'],
        [['str', '`"' + c + '"` is text already. To add ' + d + ' to it, the text must become a number.'], ['float', '`float("' + c + '") + ' + d + '` prints ' + (c + d) + '.0, with a point.']],
        '`int("' + c + '")` turns the text into the number ' + c + ', and ' + c + ' + ' + d + ' = ' + (c + d) + '.');
      else if (f === 'str') g2 = gap('___(' + c + ') + "' + d + '"', String(c) + d, 'function', ['str', 'repr'],
        [['int', c + ' is a number already. To join it to text, the number must become text.'], ['text', 'The function that turns a value into text is called `str`.'], ['string', 'The function that turns a value into text is called `str`.']],
        '`str(' + c + ')` turns the number into the text "' + c + '", and `+` joins the two pieces.');
      else g2 = gap('___("' + word + '")', String(word.length), 'function', ['len'],
        [['int', '`int` cannot read "' + word + '": it has no digits. Which function counts the characters?'], ['length', 'In Python the function is called `len`.'], ['count', 'In Python the function is called `len`.']],
        '`len` counts the characters of a piece of text: "' + word + '" has ' + word.length + '.');
      // two operators between the same two numbers
      var pair = r.pick([['/', '//'], ['/', '//'], ['//', '%'], ['*', '**'], ['/', '%'], ['+', '*']]), n, k, tries = 0, o1, o2;
      do {
        k = r.int(2, 5);
        n = pair[0] === '*' || pair[0] === '+' ? r.int(2, 9) : r.int(6, 30);
        o1 = pyOp(pair[0], n, k); o2 = pyOp(pair[1], n, k);
        tries++;
      } while ((o1 === o2 || (n === 16 && k === 2) || (pair[0] === '/' && pair[1] === '//' && r.bool() !== (n % k === 0))) && tries < 300);
      var opGap = function (op) {
        var out = pyOp(op, n, k), fits = PYOPS.filter(function (o) { return pyOp(o, n, k) === out; }), wrong = [];
        PYOPS.forEach(function (o) { if (fits.indexOf(o) < 0) wrong.push([o, '`' + n + ' ' + o + ' ' + k + '` prints ' + pyOp(o, n, k) + ': `' + o + '` ' + OPSAY[o] + '.']); });
        if (fits.indexOf('*') >= 0) wrong.push(['x', 'Python writes multiplying with a star, `*`.']);
        return gap(n + ' ___ ' + k, out, 'operator', fits, wrong, '`' + n + ' ' + op + ' ' + k + '` prints ' + out + ': `' + op + '` ' + OPSAY[op] + '.');
      };
      var g3 = opGap(pair[0]), g4 = opGap(pair[1]);
      return {
        spec: { gaps: [g1.spec, g2.spec, g3.spec, g4.spec] },
        stem: [P('Gostan means reverse. Each line was run, and its output is shown. Fill in the missing piece.'), TABLE(['the line', 'it printed'], [g1.row, g2.row, g3.row, g4.row])],
        parts: [
          part('A piece of text', [[g1.f]], { why: g1.why }),
          part('A function', [[g2.f]], { why: g2.why }),
          part('Two operators', [sameWidth([g3.f, g4.f])], { why: g3.why + ' ' + g4.why })
        ]
      };
    }
  });

  // ===================== B2.1.2 Slicing and dicing strings =====================
  // Lines for the block's chat. None of them is a line of the book. Beside each message: a word in it, and a word to put in its place.
  var CHAT = {
    times: ['06:52', '08:15', '12:05', '13:20', '18:30', '19:55', '21:14', '22:41'],
    units: ['#03-11', '#05-17', '#09-33', '#12-08', '#07-145', '#11-204', '#06-118', '#08-52'],
    says: [['Umbrella found.', 'found', 'lost'], ['Whose bicycle?', 'bicycle', 'scooter'], ['Lights are out.', 'out', 'on'], ['Too much noise!', 'noise', 'fun'],
      ['Water is back.', 'back', 'off'], ['Gate is stuck.', 'stuck', 'open'], ['Corridor is wet.', 'wet', 'dry'], ['Thank you all!', 'all', 'too']]
  };
  function chatLine(r) {
    var t = r.pick(CHAT.times), u = r.pick(CHAT.units), m = r.pick(CHAT.says)[0];
    return { time: t, unit: u, says: m, line: t + ' ' + u + ': ' + m, end: 6 + u.length };
  }
  function RULER(text, cap, bare) { return ROW(text.split(''), cap, bare ? 'letters' : 'chars'); }
  var RULER_SAYS = 'Each character has a box, and its position is under the box. The box of a space is grey.';
  function fine(wrong) { return wrong.filter(function (w) { return w && w[0] !== '' && w[0] === tidy(w[0]); }); }   // the page drops spaces at the two ends, so such an answer cannot be typed

  kind('B2.1.2', {
    id: 'slice', q: 1, land: 1, form: 'Predict', tag: 'one number of the slice', keeps: 'the line and its ruler', of: 60,
    make: function (r) {
      var c = chatLine(r), L = c.line, e = c.end, m = e + 2, ws = c.says.split(' ');
      var near = r.sample([[6, e - 1], [7, e], [6, e + 1], [8, e]], 2), far = [[m, m + ws[0].length], [L.length - ws[ws.length - 1].length, null]];
      var code = function (s) { return 'line[' + s[0] + ':' + (s[1] == null ? '' : s[1]) + ']'; };
      var cut = function (a, b) { return b == null ? L.slice(a) : L.slice(a, b); };
      var fields = function (s) {
        var a = s[0], b = s[1], v = cut(a, b);
        var wrong = b == null
          ? [[cut(a + 1), 'Position ' + a + ' is taken: a slice starts at its first number.'], [cut(a - 1), 'Count the positions from 0. This slice starts at position ' + a + '.']]
          : [[cut(a, b + 1), 'A slice stops **before** its end: position ' + b + ' is not taken.'], [cut(a + 1, b + 1), 'Count the positions from 0. This slice starts at position ' + a + ' and stops before position ' + b + '.'], [cut(a - 1, b), 'Count the positions from 0. This slice starts at position ' + a + '.']];
        return [held('`' + code(s) + '` gives', v, fine(wrong), true),
          num('characters in `' + code(s) + '`', v.length, b == null ? [[v.length - 1, 'Position ' + a + ' is taken too.'], [L.length, 'That is the length of the whole line. Count from position ' + a + ' to the end.']]
            : [[v.length + 1, 'The slice stops before position ' + b + ', so it takes ' + b + ' ' + MINUS + ' ' + a + ' characters.'], [b, 'That is where the slice stops. It takes ' + b + ' ' + MINUS + ' ' + a + ' characters.']])];
      };
      return {
        spec: { line: L, slices: near.concat(far).map(code) },
        stem: [P('The bot keeps this line of the chat in a variable called `line`. ' + RULER_SAYS), RULER(L),
          P('`line[6:' + e + ']` gives `' + c.unit + '`, the unit: ' + (e - 6) + ' characters. Fill in what each slice gives. Here the capital letters count.')],
        parts: [
          part('Two slices beside the example', [sameWidth(fields(near[0]).concat(fields(near[1])))]),
          part('Two words of the message', [sameWidth(fields(far[0]).concat(fields(far[1])))],
            { why: 'A slice starts at its first number and stops before its second, so `line[a:b]` takes b ' + MINUS + ' a characters. With no second number it runs to the end of the line.' })
        ]
      };
    }
  });

  kind('B2.1.2', {
    id: 'find', q: 2, land: 1, form: 'Compare', tag: 'the text that `find` looks for', keeps: 'the line and its ruler', of: 60,
    make: function (r) {
      var c = chatLine(r), L = c.line, e = c.end, m = e + 2, cap = L.charAt(m), low = cap.toLowerCase(), last = L.length - 1;
      var own = c.says.slice(-1), first = r.pick(['#', '-', ' ']), mark = r.bool() ? own : r.pick(['?', '!', '.'].filter(function (x) { return x !== own; })), lowAt = L.indexOf(low), markAt = L.indexOf(mark), none = 'When there is no match, `find` gives ' + MINUS + '1.';
      var F = function (piece, wrong) { return num('`line.find("' + piece + '")`', L.indexOf(piece), wrong); };
      var one = 'Count the positions from 0: the first character is at position 0.';
      return {
        spec: { line: L, finds: [first, ':', ': ', cap, low, mark].map(function (x) { return 'line.find("' + x + '")'; }) },
        stem: [P('`find` looks for a piece of text, and gives the position where it starts. It gives ' + MINUS + '1 when there is no match. ' + RULER_SAYS), RULER(L)],
        parts: [
          part('Marks in the line', [[
            F(first, first === ' ' ? [[e + 1, '`find` gives the first match from the left. The first space stands between the time and the unit.'], [6, one]] : [[L.indexOf(first) + 1, one]]),
            F(':', [[e, '`find` gives the first match from the left. The first colon is inside the time.'], [3, one]]),
            F(': ', [[2, 'The colon at position 2 has a digit after it. This search needs a colon with a space after it.'], [e + 1, '`find` gives the position where the match **starts**: the colon.']])
          ]], { why: '`find(":")` gives 2, the colon inside the time. `find(": ")` gives ' + e + ', where the unit ends. That is why the bot looks for a colon **and a space**.' }),
          part('Letters, and a mark at the end', [[
            F(cap, [[m + 1, one], lowAt >= 0 ? [lowAt, '`find` tells a capital letter from a small one. Look for the capital ' + cap + '.'] : null]),
            F(low, [[m, '`find` tells a capital letter from a small one. Position ' + m + ' holds a capital ' + cap + '.'], lowAt < 0 ? [0, none] : [lowAt + 1, one]]),
            F(mark, markAt < 0 ? [[0, none], [last, 'This line ends with another mark. `find` gives ' + MINUS + '1 when there is no match.'], [L.length, none]]
              : [[L.length, 'The last position is one less than the length: ' + last + '.'], [-1, 'This mark is in the line: look at its end.']])
          ]])
        ]
      };
    }
  });

  function botRun(L) { // what the eight lines of the worked example hold and print for a line
    var cut = L.indexOf(': '), unit = cut < 0 ? L.slice(6, -1) : L.slice(6, cut), message = L.slice(cut + 2), floor = unit.slice(1, 3), label = 'floor ' + floor;
    return { cut: cut, unit: unit, message: message, floor: floor, label: label, first: L.replace(unit, label), second: message.toUpperCase() };
  }
  function botCode(L) { return CODE('mark', { edits: [[PY.mark[0], 'line = "' + L + '"']] }); }
  var OWN_COLON = ['Found: one slipper', 'For sale: rice cooker', 'Notice: lift 2 is slow', 'Lost: blue umbrella'];   // messages with a colon and a space of their own
  kind('B2.1.2', {
    id: 'bot', q: 3, land: 1, form: 'Trace', tag: 'the input', keeps: 'the eight lines of the method', of: 60,
    make: function (r) {
      var c = chatLine(r), e = c.end, own = r.pick([true, false, false]) ? r.pick(OWN_COLON) : '';   // one question in three has a second marker, inside its message
      var L = own ? c.line.slice(0, e + 2) + own : c.line, b = botRun(L), second = own ? L.indexOf(': ', e + 1) : -1;
      return {
        spec: { line: L },
        stem: [P('At ' + c.time + ' the neighbour in ' + c.unit + ' writes. Trace the eight lines of the worked example for this line. ' + RULER_SAYS), RULER(L), botCode(L)],
        parts: [
          part('`cut` and `unit`', [[
            num('after line 2: `cut`', b.cut, [own ? [second, 'This line has two places with a colon and a space. `find` gives the first one from the left.'] : null, [2, 'That colon is inside the time. Line 2 looks for a colon **and a space**.'], [e + 1, '`find` gives the position where the marker starts: the colon.'], [e + 2, 'That is where the message starts. `cut` is the position of the colon.']]),
            held('after line 3: `unit`', b.unit, [[b.unit + ':', 'A slice stops before its end, so the colon at position ' + e + ' is not taken.'], [b.unit.slice(1), 'The slice starts at position 6, and position 6 holds the #.']], true)
          ]]),
          part('`message`, `floor` and `label`', [sameWidth([
            held('after line 4: `message`', b.message, [own ? [L.slice(second + 2), 'Line 4 starts at `cut + 2`, right after the **first** colon and space. The second pair belongs to the message.'] : null, [': ' + b.message, 'Line 4 starts at `cut + 2`. It jumps over the colon and the space.'], [L, 'Line 4 takes a slice of the line: from `cut + 2` to the end.']], true),
            held('after line 5: `floor`', b.floor, [[b.unit.slice(0, 3), 'Position 0 of `unit` holds the #. The slice starts at position 1.'], [b.unit.slice(1, 4), 'The slice stops before position 3: it takes positions 1 and 2.'], [b.unit.slice(0, 2), 'Position 0 of `unit` holds the #. The slice starts at position 1.']]),
            held('after line 6: `label`', b.label, [[b.floor, 'Line 6 joins the text "floor " and `floor`.'], ['floor', 'Line 6 joins the text "floor " and `floor`.']], true)
          ])]),
          part('The two lines that are printed', [[
            said('line 7 prints', b.first, [[L, 'Line 7 prints what `replace` gives back: the line with `label` in place of `unit`.'], [c.time + ' ' + b.label, 'Only `unit` is replaced. The rest of the line stays.']], true),
            said('line 8 prints', b.second, [[b.message, '`upper` gives back the message in capital letters, and line 8 prints that.'], [L.toUpperCase(), 'Line 8 prints `message` in capital letters, not the whole line.']], true)
          ]], { why: '`replace` and `upper` each give back a new string, and `print` shows it. `line` and `message` themselves have not changed.' })
        ]
      };
    }
  });

  kind('B2.1.2', {
    id: 'nomark', q: 4, land: 2, form: 'Predict', tag: 'edge case', keeps: 'the eight lines of the method',
    list: (function () {
      var out = [], rests = ['joined the chat', 'muted the chat', 'changed the icon', 'pinned a notice', 'added #02-41',
        'set the topic: Cleaning day', 'renamed the chat: Level 3 and up', 'pinned: Keep the stairs clear', 'started a poll: Saturday or Sunday?'];
      rests.forEach(function (rest, i) { [0, 1].forEach(function (j) { out.push([CHAT.times[(i + 3 * j) % 8], CHAT.units[(2 * i + 5 * j + 1) % 8], rest]); }); });
      return out;
    })(),
    make: function (r, c) {
      var L = c[0] + ' ' + c[1] + ' ' + c[2], e = 6 + c[1].length, b = botRun(L), none = b.cut < 0, good = c[0] + ' floor ' + c[1].slice(1, 3) + ' ' + c[2];
      return {
        spec: { line: L },
        stem: [P('The chat itself adds this line. No colon stands after the unit. Trace the eight lines of the worked example for it. ' + RULER_SAYS), RULER(L), botCode(L)],
        parts: [
          part('The marker', [[num('after line 2: `cut`', b.cut, none
            ? [[0, 'When `find` finds nothing, it gives ' + MINUS + '1, not 0.'], [2, 'The colon at position 2 has a digit after it. The marker is a colon **and a space**, and this line has none.'], [e, 'No colon stands after the unit in this line.']]
            : [[2, 'The colon at position 2 has a digit after it. The marker is a colon **and a space**, and it comes later in this line.'], [-1, 'This line has the marker, further along: a colon with a space after it.'], [b.cut + 1, '`find` gives the position of the colon, where the marker starts.'], [e, 'No colon stands after the unit in this line. The marker comes later.']])]]),
          part('The slice `line[6:cut]`', [[held('after line 3: `unit`', b.unit, fine([[c[1], 'That is what the bot should take. Follow the slice `line[6:cut]` with this value of `cut`.'],
            none ? [L.slice(6), 'In a slice, ' + MINUS + '1 means the last position, and a slice stops before its end. So the last character is left out.'] : [L.slice(6, b.cut + 1), 'A slice stops before its end, so the colon is not taken.']]), true)]]),
          part('The two lines that are printed', [
            [said('line 7 prints', b.first, fine([[good, 'That would be right. But `unit` holds more than the unit here, and `replace` swaps all of it for the label.'], [L, 'Line 7 prints what `replace` gives back: the line with `label` in place of `unit`.']]), true)],
            [said('line 8 prints', b.second, fine(none
              ? [[L.toUpperCase(), '`message` is `line[cut + 2:]`. With `cut` at ' + MINUS + '1 that is `line[1:]`: the line without its first character.'], [c[2].toUpperCase(), '`message` is `line[cut + 2:]`. With `cut` at ' + MINUS + '1 that is `line[1:]`: the line without its first character.']]
              : [[L.toUpperCase(), '`message` is the slice from `cut + 2` to the end.'], [c[2].toUpperCase(), '`message` starts after the marker, at position ' + (b.cut + 2) + '.']]), true)]
          ], { why: 'No error stops the program. It prints a line that looks like an answer and is wrong, because the marker is not where the method expects it.' })
        ]
      };
    }
  });

  var KEEPS = [ // lines 2 to 4 of a small program. a: a word of the message, b: the word to put in its place
    function (a, b) { return ['message.upper()', 'message = message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['message = message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['shout = message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(shout)']; },
    function (a, b) { return ['message.replace("' + a + '", "' + b + '")', 'message = message.upper()', 'print(message)']; },
    function (a, b) { return ['message = message.replace("' + a + '", "' + b + '")', 'message.upper()', 'print(message)']; },
    function (a, b) { return ['message.upper()', 'message.replace("' + a + '", "' + b + '")', 'print(message.lower())']; },
    function (a, b) { return ['message = message.upper()', 'message = message.replace("' + a + '", "' + b + '")', 'print(message)']; },
    function (a, b) { return ['message.lower()', 'shout = message.upper()', 'print(shout)']; }
  ];
  function keepRun(lines) { // the four lines, followed one by one: what is printed, and which of lines 2 and 3 leave every variable as it was
    var names = { message: /^message = "(.*)"$/.exec(lines[0])[1] }, same = [], out = null;
    var value = function (code) {
      var m = /^message\.(upper|lower|replace)\((?:"([^"]*)", "([^"]*)")?\)$/.exec(code), s = names.message;
      if (!m) return names[code];
      return m[1] === 'upper' ? s.toUpperCase() : m[1] === 'lower' ? s.toLowerCase() : s.split(m[2]).join(m[3]);
    };
    lines.slice(1).forEach(function (line, i) {
      var p = /^print\((.*)\)$/.exec(line), g = /^(\w+) = (.*)$/.exec(line);
      if (p) out = value(p[1]);
      else if (g) { if (names[g[1]] === value(g[2])) same.push(i + 2); names[g[1]] = value(g[2]); }
      else same.push(i + 2);
    });
    return { prints: out, same: same };
  }
  kind('B2.1.2', {
    id: 'keep', q: 7, land: 2, form: 'Why like that?', tag: 'the result', keeps: '`upper` and `replace`',
    list: (function () { var out = []; CHAT.says.forEach(function (s, i) { KEEPS.forEach(function (k, j) { out.push([i, j]); }); }); return out; })(),
    make: function (r, c) {
      var s = CHAT.says[c[0]], M = s[0], swap = M.split(s[1]).join(s[2]), U = M.toUpperCase(), k = c[1];
      var lines = ['message = "' + M + '"'].concat(KEEPS[k](s[1], s[2])), run = keepRun(lines);
      var lost = '`upper`, `lower` and `replace` do not change a string. Each gives back a new string, and that string is lost unless a line keeps it in a variable.';
      var caps = 'Line 2 keeps the capital letters in `message`.', small = '`replace` looks for "' + s[1] + '" in small letters. After line 2 the message is in capital letters, so nothing is replaced.';
      var wrong = k === 5 ? [[M, 'Line 4 prints what `lower` gives back: the message in small letters.'], [U, lost], [swap, lost], [swap.toLowerCase(), lost], [swap.toUpperCase(), lost]]
        : k === 6 ? [[M, caps], [swap, caps], [swap.toUpperCase(), small]]
        : k === 7 ? [[M, 'Line 4 prints `shout`, and line 3 gave it the capital letters.'], [M.toLowerCase(), lost]]
        : [[M, 'One line keeps its new string: it starts with a name and `=`.'], [U, lost], [swap, lost], [swap.toUpperCase(), lost]];
      var rowWrong = run.same.length === 2 ? [[[2], 'Line 3 gives its new string to no name either.'], [[3], 'Line 2 gives its new string to no name either.']]
        : k === 6 ? [[[2, 3], caps + ' That is a change.'], [[2], caps + ' That is a change.']]
        : [[[2, 3], 'A line that starts with a name and `=` keeps the new string in that name.'], [run.same[0] === 2 ? [3] : [2], 'Look for the line that only makes a new string, and gives it to no name.']];
      var row = seq('of lines 2 and 3, the lines that change nothing', run.same, rowWrong);
      row.set = true;
      var why = k === 5 ? 'Lines 2 and 3 each make a new string and give it to no name. Line 4 prints the small letters, and keeps nothing either.'
        : k === 6 ? 'Line 3 does keep its result. But `replace` finds no "' + s[1] + '" in the capital letters of line 2, so it gives back the same text.'
        : 'A string never changes. `upper`, `lower` and `replace` each make a new string, and only a line that starts with a name and `=` keeps it.';
      return {
        spec: { lines: lines },
        stem: [P('The bot wants to change a message. A line **changes nothing** when every variable holds the same text after it as before it.'), LINES(lines)],
        parts: [
          part('What the program prints', [[said('it prints', run.prints, wrong, true)]]),
          part('Lines 2 and 3', [[row]], { why: why })
        ]
      };
    }
  });

  var SLICED = [ // a word, and the words inside it: at its start, at its end, in its middle. Each stands in the word once
    ['playground', ['play'], ['ground', 'round'], ['lay']], ['staircase', ['stair'], ['case'], ['air']], ['raincoat', ['rain'], ['coat', 'oat'], ['in']],
    ['bookshelf', ['book', 'books'], ['shelf', 'elf'], ['she']], ['sunflower', ['sun'], ['flower', 'lower'], ['flow', 'low']], ['keyboard', ['key'], ['board'], ['boa', 'oar']],
    ['homework', ['home'], ['work'], ['me']], ['wardrobe', ['ward', 'war'], ['robe'], ['rob']], ['waterfall', ['water'], ['fall', 'all'], ['ate']], ['rainbow', ['rain'], ['bow'], ['in']]
  ];
  kind('B2.1.2', {
    id: 'gostan', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the rule of the slice',
    list: (function () {
      var out = [];
      SLICED.forEach(function (w) { w[1].forEach(function (a) { w[2].forEach(function (b) { w[3].forEach(function (c) { out.push([w[0], a, b, c]); }); }); }); });
      return out;
    })(),
    make: function (r, c) {
      var w = c[0], n = w.length, pre = c[1], suf = c[2], mid = c[3], at = w.indexOf(mid), sufAt = n - suf.length;
      var once = w.split('').filter(function (x) { return w.indexOf(x) === w.lastIndexOf(x); }), ch = r.pick(once), chAt = w.indexOf(ch);
      var from0 = 'Count the positions from 0: the first letter is at position 0.';
      var N = function (label, v, wrong) { return num(label, v, wrong, { lo: v, hi: v, also: [[v - n, v - n]], d: v + ' (' + MINUS + (n - v) + ' is right too)' }); };
      var stops = function (b) { return [[b - 1, 'A slice stops **before** its end. To take position ' + (b - 1) + ', the end must be ' + b + '.']]; };
      return {
        spec: { word: w, gaps: [{ slice: 'word[a:b]', gives: pre }, { slice: 'word[a:]', gives: suf }, { slice: 'word[a:b]', gives: mid }, { slice: 'word[a]', gives: ch }] },
        stem: [P('Gostan means reverse. Here `word = "' + w + '"`. Each slice gave the piece beside it. Count the positions from 0, then fill in the numbers.'), RULER(w, null, true),
          TABLE(['the slice', 'it gave'], [['`word[a:b]`', '`' + pre + '`'], ['`word[a:]`', '`' + suf + '`'], ['`word[a:b]`', '`' + mid + '`'], ['`word[a]`', '`' + ch + '`']])],
        parts: [
          part('`' + pre + '` and `' + suf + '`', [[
            N('`' + pre + '`: a, the start', 0, [[1, from0]]), N('`' + pre + '`: b, the end', pre.length, stops(pre.length)),
            N('`' + suf + '`: a, the start', sufAt, [[sufAt + 1, from0], [suf.length, 'That is the number of letters in `' + suf + '`. The slice needs the position of its first letter.']])
          ]]),
          part('`' + mid + '` and `' + ch + '`', [[
            N('`' + mid + '`: a, the start', at, [[at + 1, from0]]), N('`' + mid + '`: b, the end', at + mid.length, stops(at + mid.length)),
            N('`' + ch + '`: a, the position', chAt, [[chAt + 1, from0]])
          ]], { why: 'In `word[a:b]`, a is the position of the first letter taken, and b is one more than the position of the last. A position can also be counted from the end: ' + MINUS + '1 is the last letter.' })
        ]
      };
    }
  });

  // ===================== B2.1.3 Exceptions =====================
  function pyInt(t) { var m = /^\s*([+-]?)(\d+)\s*$/.exec(t); return m ? Number(m[1] + m[2]) : null; }   // what int(text) gives. null: it raises a ValueError
  function pyDigits(t) { return /^\d+$/.test(t); }                                                       // text.isdigit()
  var VE = ['VE', 'ValueError'], WHOLE = '`int` reads the whole text, or nothing. It does not stop part of the way and keep what it has.';
  function Q(t) { return '`"' + t + '"`'; }   // a text, shown with its quotes

  // one call of int. texts: [the text, the wrong answers with their hints], by the number n
  var INTS = [
    { say: 'Spaces', calls: [
      function (n) { return [' ' + n + ' ', [['VE', 'Spaces around the digits are fine: `int` takes them off first.']]]; },
      function (n) { return [' ' + n, [['VE', 'A space in front of the digits is fine: `int` takes it off first.']]]; },
      function (n) { return [n + ' ', [['VE', 'A space after the digits is fine: `int` takes it off first.']]]; },
      function (n) { var a = String(n).charAt(0), b = String(n).charAt(1); return [a + ' ' + b, [[n, 'A space inside the number is not taken off, and `int` cannot read it.'], [a, WHOLE]]]; },
      function (n) { var a = String(n).charAt(0), b = String(n).charAt(1); return [' ' + a + ' ' + b + ' ', [[n, '`int` takes off the spaces at the two ends only. The space inside stays, and `int` cannot read it.'], [a, WHOLE]]]; }
    ] },
    { say: 'A zero in front, and a point', calls: [
      function (n) { return ['0' + n, [['VE', 'A zero in front is fine for `int`.'], ['0' + n, 'An integer has no zero in front. `int` gives ' + n + '.']]]; },
      function (n) { return ['00' + n, [['VE', 'Zeros in front are fine for `int`.'], ['00' + n, 'An integer has no zeros in front. `int` gives ' + n + '.']]]; },
      function (n) { return [n + '.50', [[n, '`int` does not cut the text at the point. It cannot read a point at all.'], [n + 1, '`int` does not round text. It cannot read a point at all.'], [n + '.5', 'That is a decimal, and `int` cannot read a point. `float` could.'], [n + '.50', 'That is a decimal, and `int` cannot read a point. `float` could.']]]; },
      function (n) { return [n + '.0', [[n, 'Even with a zero after it, `int` cannot read a point.'], [n + '.0', 'That is a decimal, and `int` cannot read a point. `float` could.']]]; }
    ] },
    { say: 'A sign in front, and other marks', calls: [
      function (n) { return ['-' + n, [['VE', MINUS + n + ' is a whole number, and `int` reads the minus sign.'], [n, 'The minus sign is read too.']]]; },
      function (n) { return ['+' + n, [['VE', '`int` reads a plus sign in front.'], ['+' + n, 'A number is shown without its plus sign: ' + n + '.']]]; },
      function (n) { return [n + ',000', [[n * 1000, '`int` cannot read a comma.'], [n, WHOLE]]]; },
      function (n) { return ['$' + n, [[n, '`int` reads digits, with one plus or minus sign in front at most. It cannot read a dollar sign.']]]; },
      function (n) { return ['- ' + n, [[-n, 'The space stands between the sign and the digits. `int` takes off spaces at the two ends only.'], [n, 'The space stands between the sign and the digits. `int` takes off spaces at the two ends only.']]]; }
    ] }
  ];
  kind('B2.1.3', {
    id: 'int', q: 1, land: 1, form: 'Predict', tag: 'the text that `int` must read', keeps: 'the call `int(text)`', of: 60,
    make: function (r) {
      var n = r.pick([12, 15, 18, 24, 25, 28, 32, 36, 45, 48, 52, 64, 75, 86, 96]), sets, flat, reads;
      do { // two calls for each part. Of the six, at least two give a number and at least two raise the exception
        sets = INTS.map(function (g) { return r.sample(g.calls, 2).map(function (f) { return f(n); }); });
        flat = sets[0].concat(sets[1], sets[2]);
        reads = flat.filter(function (c) { return pyInt(c[0]) != null; }).length;
      } while (reads < 2 || reads > 4);
      var blank = function (c) {
        var v = pyInt(c[0]), label = '`int("' + c[0] + '")`', wrong = c[1].map(function (w) { return [String(w[0]), w[1]]; });
        if (v == null) return words(label, VE, wrong, 'VE');
        var ve = wrong.filter(function (w) { return w[0] === 'VE'; })[0];
        return said(label, String(v), wrong.concat(ve ? [['ValueError', ve[1]]] : []));
      };
      return {
        spec: { calls: flat.map(function (c) { return 'int("' + c[0] + '")'; }) },
        stem: [P('A boy of seven types amounts into a file, and `int` must read each text. Fill in what each call gives: a number, or VE when `int` raises a `ValueError`.')],
        parts: (function () { var all = sameWidth(flat.map(blank)); return INTS.map(function (g, i) { return part(g.say, [all.slice(2 * i, 2 * i + 2)]); }); })()
      };
    }
  });

  // a file of festive packets: what the boy types
  var PACKETS = {
    good: [2, 6, 8, 10, 12, 20, 50],
    words: { 6: 'six', 8: 'eight', 12: 'twelve', 20: 'twenty' },
    bad: [ // [the text, what a hasty reader would add, how the hints name the text]
      function (n) { return ['$' + n, n]; },
      function (n) { return [n + '.0', n]; },
      function (n) { return [n + ' dollars', n]; },
      function (n) { return PACKETS.words[n] ? [PACKETS.words[n], n] : ['$' + n + '.00', n]; },
      function (n) { return n > 9 ? [String(n).charAt(0) + ' ' + String(n).charAt(1), n] : [n + '!', n]; },
      function () { return ['', 0]; }
    ],
    tricky: [
      function (n) { return [' ' + n + ' ', '`int` takes off the spaces around the digits']; },
      function (n) { return ['0' + n, 'A zero in front is fine for `int`']; },
      function (n) { return ['+' + n, '`int` reads a plus sign in front']; }
    ]
  };
  function packetFile(entries) { return 'lines = [' + entries.map(function (e) { return '"' + e + '"'; }).join(', ') + ']'; }
  function carefulRun(entries) { // the program with the try inside the loop: after each line of the file, and at the end
    var total = 0, skipped = 0, rows = entries.map(function (e) {
      var v = pyInt(e), before = total;
      if (v == null) skipped++; else total += v;
      return { text: e, value: v, before: before, total: total };
    });
    return { rows: rows, total: total, skipped: skipped };
  }
  function named(e) { return e === '' ? 'the empty text' : Q(e); }
  kind('B2.1.3', {
    id: 'packets', q: 3, land: 1, form: 'Trace', tag: 'the input', keeps: 'the twelve lines of the program', of: 60,
    make: function (r) {
      var goods = r.shuffle(PACKETS.good), first = String(goods[0]), debt = r.pick([2, 6, 8, 10]), bads = r.shuffle(PACKETS.bad);
      var bad = bads[0](goods[1]), third = r.pick(['bad', 'good', 'tricky']), slip = {};
      var rest = [{ e: bad[0], kind: 'bad', adds: bad[1] }, { e: '-' + debt, kind: 'debt' }];
      if (third === 'bad') { var b2 = bads[1](goods[2]); rest.push({ e: b2[0], kind: 'bad', adds: b2[1] }); }
      else if (third === 'good') rest.push({ e: String(goods[2]), kind: 'good' });
      else { var t = r.pick(PACKETS.tricky)(goods[2]); rest.push({ e: t[0], kind: 'tricky', fine: t[1] }); }
      rest = r.shuffle(rest);
      var entries = [first].concat(rest.map(function (x) { return x.e; })), run = carefulRun(entries), line1 = packetFile(entries);
      var YN = ['yes', 'no'];
      var rowBlanks = function (x, i) { // i: 1 to 3, for file lines 2 to 4
        var at = '', row = run.rows[i], what = named(x.e);
        if (x.kind === 'bad') return [
          pick(at + 'does line 7 run?', YN, 'no', [['yes', 'Line 6 fails for ' + what + ', so the rest of the `try` is skipped.']]),
          pick(at + 'does line 9 run?', YN, 'yes', [['no', 'Line 6 raises a `ValueError`, and line 8 catches it.']]),
          num(at + 'line 11 prints', row.total, [[row.total + x.adds, '`int` cannot read ' + what + '. Nothing is added.'], [0, '`finally` prints the total so far, whatever happened.']])];
        if (x.kind === 'debt') return [
          pick(at + 'does line 7 run?', YN, 'yes', [['no', '`int` reads ' + MINUS + debt + ' without complaint, so line 7 runs.']]),
          pick(at + 'does line 9 run?', YN, 'no', [['yes', '`int` reads ' + MINUS + debt + ' without complaint, so nothing is raised.']]),
          num(at + 'line 11 prints', row.total, [[row.before, '`int` reads ' + MINUS + debt + ', and line 7 adds it: ' + row.before + ' ' + MINUS + ' ' + debt + '.'], [row.before + debt, 'The amount is ' + MINUS + debt + ', so the total goes down.']])];
        var fine = x.kind === 'tricky' ? x.fine : '`int` reads ' + what;
        return [
          pick(at + 'does line 7 run?', YN, 'yes', [['no', fine + ', so line 7 adds the amount.']]),
          pick(at + 'does line 9 run?', YN, 'no', [['yes', 'No exception is raised for ' + what + ', so the `except` part does not run.']]),
          num(at + 'line 11 prints', row.total, [[row.before, 'Line 7 adds the amount first. Then `finally` prints the new total.']])];
      };
      var debtAt = 0, badAt = [];
      rest.forEach(function (x, i) { if (x.kind === 'debt') debtAt = i + 2; if (x.kind === 'bad') badAt.push(i + 2); });
      var last = said('the last line of the screen', 'skipped ' + run.skipped, [['skipped ' + (run.skipped + 1), 'Only a line that `int` cannot read is skipped. `int` reads ' + MINUS + debt + '.'],
        ['skipped ' + (run.skipped - 1), 'Count each line of the file for which line 9 runs.'], [String(run.skipped), 'Write the whole line. Line 12 prints a word before the number.']]);
      return {
        spec: { lines: [line1].concat(PY.careful.slice(1)) },
        stem: [P('The boy types another file of four lines. Trace the program of the worked example for this file.'), CODE('careful', { edits: [[PY.careful[0], line1]] }),
          TABLE(['line of the file', 'does line 7 run?', 'does line 9 run?', 'line 11 prints'], [['1', 'yes', 'no', first]], 'The first line of the file, as an example')],
        parts: [
          part('Line 2 of the file, ' + named(rest[0].e), [rowBlanks(rest[0], 1)]),
          part('Line 3 of the file, ' + named(rest[1].e), [rowBlanks(rest[1], 2)]),
          part('Line 4 of the file, ' + named(rest[2].e) + ', and the end of the program', [rowBlanks(rest[2], 3).concat([last])]),
          part('A line that raises no exception and is surely wrong', [[num('line of the file', debtAt, badAt.map(function (b) { return [b, 'Line ' + b + ' of the file does raise an exception, and the program counts it as skipped.']; }))]],
            { why: 'A packet cannot hold less than nothing, and `int` reads ' + MINUS + debt + ' without complaint. A program that raises no exception can still give a wrong total.' })
        ]
      };
    }
  });

  kind('B2.1.3', {
    id: 'outside', q: 4, land: 2, form: 'Predict', tag: 'where the `try` stands', keeps: 'the six lines of the file', of: 60,
    make: function (r) {
      var at = r.int(2, 5), goods = r.shuffle(PACKETS.good), bads = r.shuffle(PACKETS.bad), entries = [], i;
      for (i = 0; i < 6; i++) entries.push(String(goods[i]));
      entries[at - 1] = bads[0](goods[at - 1])[0];
      var second = at < 6 && r.bool() ? r.int(at + 1, 6) : 0;      // sometimes a second bad line comes later
      if (second) entries[second - 1] = bads[1](goods[second - 1])[0];
      var line1 = packetFile(entries), total = 0, careful = carefulRun(entries);
      for (i = 0; i < at - 1; i++) total += pyInt(entries[i]);
      var around = 'The `try` is around the whole loop now. The first bad line ends the loop.';
      return {
        spec: { lines: [line1].concat(PY.outside.slice(1)) },
        stem: [P('A cousin moves the `try` so that it stands around the whole loop. The file has six lines.'), CODE('outside', { edits: [[PY.outside[0], line1]] }),
          CODE('careful', { edits: [[PY.careful[0], line1]], mark: [], fold: 'The program of the worked example, with the `try` inside the loop' })],
        parts: [
          part('What the cousin\'s program prints', [[seq('line 10 prints', [total, 1], [[[careful.total, careful.skipped], around], [[total, careful.skipped], 'The loop ends at the first bad line, so only one line is counted.'],
            [[careful.total, 1], around], [[total], 'Line 10 prints two values: the total, then `skipped`.']])]]),
          part('Lines of the file that are never read', [[num('lines', 6 - at, [[7 - at, 'Line ' + at + ' of the file was read. It is the one that raised the exception.'], [0, 'After the `except` part, the program does not go back into the loop.'],
            [at, 'That is how many lines were read. Count the lines after line ' + at + ' of the file.']])]]),
          part('The same file in the program of the worked example', [[
            num('the last total that it prints', careful.total, [[total, 'With the `try` inside the loop, one bad line is skipped and the loop goes on with the next line.']]),
            num('its count of skipped lines', careful.skipped, [[careful.skipped + 1, 'Count the lines of the file that `int` cannot read.'], [careful.skipped - 1, 'Count the lines of the file that `int` cannot read.'], [6 - at, 'That program reads every line of the file. It skips only a line that `int` cannot read.']])
          ]], { why: 'Around the loop, one bad line ends the reading: all or nothing. Inside the loop, one bad line costs one line.' })
        ]
      };
    }
  });

  var TIN = { words: { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' } };
  function tinRun(sweets, children) { // the eleven lines, for values that are numbers or text
    var says = ['open the tin'], error = null;
    if (typeof sweets !== 'number' || typeof children !== 'number') error = 'TypeError';
    else if (children === 0) says.push('nobody came');
    else says.push('each child gets ' + Math.floor(sweets / children));
    says.push('close the tin');
    if (!error) says.push('lights off');
    return { says: says, error: error };
  }
  kind('B2.1.3', {
    id: 'sweets', q: 8, land: 3, form: 'Trace', tag: 'the setting', keeps: 'try, except, finally', of: 60,
    make: function (r) {
      var c = r.int(3, 8), s = c * r.int(3, 7) + r.int(1, c - 1), few = r.int(2, c - 1);
      var py = function (v) { return typeof v === 'string' ? '"' + v + '"' : String(v); };
      var all = [
        { s: s, c: c }, { s: few, c: c }, { s: s, c: 0 },
        { s: s, c: r.bool() ? TIN.words[c] : String(c) }, { s: String(s), c: c }
      ], runs;
      do { runs = r.sample(all, 3); } while (runs.indexOf(all[3]) >= 0 && runs.indexOf(all[4]) >= 0);   // one run with a TypeError at most, so that no two runs have the same screen
      var noCatch = 'Line 7 names `ZeroDivisionError` only. A `TypeError` is not caught.', stops = 'Nothing handles the `TypeError`, so the program stops after the `finally` part. Line 11 never runs.';
      var parts = runs.map(function (x, i) {
        var run = tinRun(x.s, x.c), says = run.says, end = says[says.length - 1], name = 'Run ' + (i + 1) + ': `sweets = ' + py(x.s) + '` and `children = ' + py(x.c) + '`', more = i === 2 ? { why: 'The tin is closed in all three runs. That is what `finally` is for.' } : null;
        if (run.error) return part(name + ', and a `' + run.error + '`', [[
          num('lines on the screen before the error message', says.length, [[3, stops], [1, '`finally` runs even when the program is about to stop.'], [4, noCatch + ' The program stops after `finally`.'], [0, 'Line 3 runs before the `try`, and `finally` runs even when the program is about to stop.']]),
          said('the last of them', end, [['lights off', stops], ['nobody came', noCatch], ['open the tin', '`finally` runs even when the program is about to stop.']])
        ]], more);
        if (x.c === 0) return part(name, [[
          num('lines on the screen', says.length, [[3, 'The exception is handled, so the program goes on to line 11.'], [5, 'Line 5 fails, so line 6 is skipped: no line says what each child gets.'], [2, 'This exception is handled: the `except` part prints a line, and the program goes on to line 11.']]),
          said('its second line', says[1], [['each child gets 0', 'Dividing by 0 raises a `ZeroDivisionError`. Line 6 is skipped, and the `except` part runs.'], ['close the tin', 'The `except` part runs first, and then `finally`.']]),
          said('its last line', end, [['close the tin', 'The exception was handled, so the program goes on after the `try` statement, to line 11.']])
        ]], more);
        var q = Math.floor(x.s / x.c), exact = Math.round(100 * x.s / x.c) / 100;
        return part(name, [[
          num('lines on the screen', says.length, [[3, '`finally` runs when nothing goes wrong too, and then line 11 runs.'], [5, 'No exception is raised, so the `except` part is skipped.']]),
          said('its second line', says[1], [['each child gets ' + exact, '`//` drops the part after the point: ' + x.s + ' // ' + x.c + ' is ' + q + '.'], ['each child gets ' + (q + 1), '`//` does not round up: ' + x.s + ' // ' + x.c + ' is ' + q + '.'],
            ['nobody came', x.s < x.c ? 'No exception is raised: ' + x.s + ' // ' + x.c + ' is 0. Only dividing **by** 0 raises one.' : 'No exception is raised, so the `except` part is skipped.'], [String(q), 'Write the whole line. Line 6 prints three words before the number.']]),
          said('its last line', end, [['close the tin', 'No exception was raised, so the program goes on after the `try` statement, to line 11.']])
        ]], more);
      });
      sameWidth([].concat.apply([], parts.map(function (p) { return p.mk[0].f; })));
      return {
        spec: { runs: runs.map(function (x) { return ['sweets = ' + py(x.s), 'children = ' + py(x.c)]; }) },
        stem: [P('A tin of sweets is shared among the children who visit. Lines 1 and 2 change from run to run. For each run, fill in what is on the screen.'), CODE('sweets', { mark: [1, 2] })],
        parts: parts
      };
    }
  });

  var TYPED = { // what a person types into the booking form, by the number n. way: what each way gives, T for "Type a number."
    differ: [
      function (n) { return { t: ' ' + n, one: '`isdigit` says no when any character is not a digit, and a space is not a digit.', two: '`int` takes off the spaces around the digits.' }; },
      function (n) { return { t: n + ' ', one: '`isdigit` says no when any character is not a digit, and a space is not a digit.', two: '`int` takes off the spaces around the digits.' }; },
      function (n) { return { t: '-' + n, one: 'A minus sign is not a digit, so `isdigit` says no.', two: '`int` reads a minus sign: ' + MINUS + n + ' is a whole number.', minus: n }; },
      function (n) { return { t: '+' + n, one: 'A plus sign is not a digit, so `isdigit` says no.', two: '`int` reads a plus sign in front.' }; }
    ],
    refused: [
      function (n) { return { t: n + ' pax', one: '`isdigit` looks at every character. The space and the letters are not digits.' }; },
      function (n) { return { t: n + '.5', one: '`isdigit` looks at every character, and a point is not a digit.' }; },
      function (n) { return { t: 'about ' + n, one: '`isdigit` looks at every character. The letters and the space are not digits.' }; },
      function () { return { t: '', one: 'An empty text has no digits, so `isdigit` says no.' }; }
    ],
    read: [
      function (n) { return { t: String(n) }; },
      function (n) { return { t: '0' + n, zero: true }; }
    ]
  };
  kind('B2.1.3', {
    id: 'ways', q: 9, land: 3, form: 'Like that also can?', tag: 'the method', keeps: 'what the user types', of: 60,
    make: function (r) {
      var n = r.int(2, 12), d = r.shuffle(TYPED.differ), third = r.bool() ? d[1](n + 1) : r.pick(TYPED.read)(n + 1);
      var typed = r.shuffle([d[0](n), r.pick(TYPED.refused)(n + 2), third]), T = ['T'];
      var gives = function (x, way) { var ok = way === 1 ? pyDigits(x.t) : pyInt(x.t) != null; return ok ? pyInt(x.t) : null; };
      var blank = function (x, way) {
        var v = gives(x, way), label = Q(x.t) + ': way ' + way + ' gives', bare = String(pyInt(x.t) == null ? '' : Math.abs(pyInt(x.t)));
        if (v == null) {
          var hint = way === 1 ? x.one : WHOLE + ' It raises a `ValueError`, and the handler answers.';
          return words(label, T, fine([[String(pyInt(x.t) == null ? parseInt(x.t, 10) : pyInt(x.t)), hint], [bare, hint]]).filter(function (w) { return w[0] !== 'NaN'; }), 'T');
        }
        var wrong = [['T', way === 1 ? 'Every character is a digit, so `isdigit` says yes, and `int` reads the text.' : (x.two || '`int` reads this text.')]];
        if (x.minus) wrong.push([String(x.minus), 'The minus sign is read too.']);
        if (x.zero) wrong.push([x.t, 'An integer has no zero in front. `int` gives ' + v + '.']);
        return said(label, String(v), wrong);
      };
      var differ = typed.filter(function (x) { return gives(x, 1) !== gives(x, 2); }).length, minus = typed.filter(function (x) { return x.minus; })[0];
      return {
        spec: { texts: typed.map(function (x) { return x.t; }) },
        stem: [P('A booking form asks how many people are coming. Two ways read what is typed. Fill in what each way gives for each text. Type T where the way answers "Type a number."'),
          CODE('way_1', { mark: [] }), CODE('way_2', { mark: [] })],
        parts: [
          part('Way 1, which asks `isdigit` first', [typed.map(function (x) { return blank(x, 1); })]),
          part('Way 2, which lets `int` try', [typed.map(function (x) { return blank(x, 2); })]),
          part('Texts for which the two ways give different answers', [[num('texts', differ, [[3 - differ, 'Compare the two answers for each text. Count the texts where they are not the same.'], [3, 'Both ways answer "Type a number." for one of the texts.'], [0, 'A space or a sign stops `isdigit`, and `int` reads past it.']])]],
            { why: 'Way 1 is stricter: `isdigit` says no to a space and to a sign. Way 2 lets `int` decide.' + (minus ? ' So way 2 lets a booking for ' + MINUS + minus.minus + ' people through: the number must be tested too.' : '') })
        ]
      };
    }
  });

  // ===================== B2.1.4 Debugging =====================
  // The ten lines of `highest`, read line by line, so that a changed line can be run here too.
  function pyExpr(e, s) { // the few expressions that these lines use
    var m;
    if (/^\d+$/.test(e)) return Number(e);
    if (/^[a-z]+$/.test(e)) return s[e];
    if ((m = /^([a-z]+) ([+-]) (\d+)$/.exec(e))) return m[2] === '+' ? s[m[1]] + Number(m[3]) : s[m[1]] - Number(m[3]);
    if ((m = /^(max|min)\(([a-z]+), ([a-z]+)\)$/.exec(e))) return Math[m[1]](s[m[2]], s[m[3]]);
    throw new Error('cannot read ' + e);
  }
  function pyDo(line, s) { var m = /^([a-z]+) = (.+)$/.exec(line.trim()); if (!m) throw new Error('cannot run ' + line); s[m[1]] = pyExpr(m[2], s); }
  function pyTest(line, s) { var m = /^if jump (==|!=) "(.)":$/.exec(line.trim()); if (!m) throw new Error('cannot test ' + line); return (s.jump === m[2]) === (m[1] === '=='); }
  function hiRun(lines, log) { // level and best at the end of each pass, the level each time line 6 or line 9 is reached, and what is returned
    var s = {}, rows = [], at6 = [], at9 = [];
    pyDo(lines[1], s); pyDo(lines[2], s);
    log.split('').forEach(function (j) {
      s.jump = j;
      if (pyTest(lines[4], s)) { at6.push(s.level); pyDo(lines[5], s); pyDo(lines[6], s); } else { at9.push(s.level); pyDo(lines[8], s); }
      rows.push([j, s.level, s.best]);
    });
    return { rows: rows, value: s.best, at6: at6, at9: at9 };
  }
  function hiWith(n, text) { var lines = PY.highest.slice(), old = lines[n - 1]; lines[n - 1] = old.slice(0, old.length - old.trim().length) + text; return lines; }
  function logsOf(lengths) { // every log of these lengths, in a fixed order
    var out = [];
    lengths.forEach(function (n) { for (var i = 0; i < (1 << n); i++) { var t = ''; for (var b = n - 1; b >= 0; b--) t += (i >> b) & 1 ? 'N' : 'Y'; out.push(t); } });
    return out;
  }
  function spread(list, n) { var out = []; for (var i = 0; i < n && i < list.length; i++) out.push(list[Math.floor(i * list.length / Math.min(n, list.length))]); return out; }
  var COUNTS = 'That counts the clean jumps. A miss sends the rope back to level 0, and the score is the highest level that it reached.';
  var RULES = 'A turn at zero point is written as a log: Y for a clean jump, N for a miss. A clean jump takes the rope up one level. A miss sends it back to level 0. The score is the highest level that the rope reached.';

  kind('B2.1.4', {
    id: 'score', q: 1, land: 1, form: 'Predict', tag: 'the log of jumps', keeps: 'the mended function', of: 60,
    make: function (r) {
      var Y = function (n) { return new Array(n + 1).join('Y'); }, N = function (n) { return new Array(n + 1).join('N'); };
      var a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 2), mid = r.shuffle([Y(a) + 'N' + Y(b + (a === b ? 1 : 0)), (r.bool() ? 'N' : '') + Y(c + 1) + 'N' + Y(c) + (r.bool() ? 'N' : 'NY')]);
      var ends = r.shuffle([Y(r.int(2, 6)), N(r.int(2, 4))]), long = r.int(4, 6), from = r.bool() ? 0 : 1, alt = '', short = r.pick(['', 'Y', 'N']), i;
      for (i = 0; i < long; i++) alt += (i + from) % 2 ? 'N' : 'Y';     // jump, miss, jump, miss: two misses at least
      var last = r.shuffle([alt, short]);
      var blank = function (log) {
        var run = hiRun(PY.highest, log), ys = log.split('Y').length - 1, end = run.rows.length ? run.rows[run.rows.length - 1][1] : 0, wrong = [[ys, COUNTS]];
        if (log && ys === 0) wrong = [[log.length, 'Every jump is a miss, so the rope never leaves level 0.']];
        else if (log === alt) wrong.push([2, 'Each miss sends the rope back to 0, so it never gets past level 1.']);
        wrong.push([end, 'That is the level at the end of the turn. The score is the highest level that the rope reached.'], [log.length, 'That is the number of jumps. The score is the highest level that the rope reached.']);
        return num('`"' + log + '"`', run.value, wrong);
      };
      var why = short === '' ? 'For the empty log the loop never runs, and the function returns the 0 that `best` started with.'
        : short === 'N' ? 'For one miss, line 9 sets the level to 0, and `best` is still the 0 that it started with.' : 'One clean jump takes the level to 1, and line 7 takes `best` to 1 with it.';
      return {
        spec: { logs: mid.concat(ends, last) },
        stem: [P(RULES + ' Fill in what `highest` returns for each log.'), CODE('highest', { mark: [] })],
        parts: [
          part('A miss in the middle', [mid.map(blank)]),
          part('All clean, and all misses', [ends.map(blank)]),
          part('Jump and miss in turn, and a very short log', [last.map(blank)], { why: why })
        ]
      };
    }
  });

  // changes that are shown, and traced: [what changed, the lines, how the hints say it]
  var FAULTS = [
    { id: 'swap', lines: function () { var l = PY.highest.slice(), t = l[5]; l[5] = l[6]; l[6] = t; return l; }, mark: [6, 7], says: 'Lines 6 and 7 have changed places.', does: '`best` is taken before `level` goes up, so it is one jump behind' },
    { id: 'less', lines: function () { return hiWith(9, 'level = level - 1'); }, mark: [9], says: 'Line 9 has changed.', does: 'a miss takes one level off, and does not send the rope back to 0' },
    { id: 'twos', lines: function () { return hiWith(6, 'level = level + 2'); }, mark: [6], says: 'Line 6 has changed.', does: 'a clean jump takes the rope up two levels' },
    { id: 'min', lines: function () { return hiWith(7, 'best = min(best, level)'); }, mark: [7], says: 'Line 7 has changed.', does: '`min` keeps the smaller of the two, so `best` never leaves 0' }
  ];
  function firstWrong(mine, rules) { // the first row where a value differs, and the columns that differ in it
    for (var i = 0; i < mine.length; i++) {
      var lv = mine[i][1] !== rules[i][1], bs = mine[i][2] !== rules[i][2];
      if (lv || bs) return { row: i + 1, col: lv && bs ? 'both' : lv ? 'level' : 'best' };
    }
    return null;
  }
  kind('B2.1.4', {
    id: 'fault', q: 3, land: 1, form: 'Trace', tag: 'the bug', keeps: 'the trace table and its columns',
    list: (function () {
      var out = [];
      FAULTS.forEach(function (f, i) {
        var lines = f.lines(), fit = logsOf([3, 4, 5]).filter(function (log) {
          var mine = hiRun(lines, log), rules = hiRun(PY.highest, log);
          return mine.value !== rules.value && log.indexOf('N') >= 0 && log.split('N').length <= 3;     // a wrong score, and one or two misses
        });
        spread(fit, 6).forEach(function (log) { out.push([i, log]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var f = FAULTS[c[0]], log = c[1], lines = f.lines(), mine = hiRun(lines, log), rules = hiRun(PY.highest, log), w = firstWrong(mine.rows, rules.rows);
      var col = function (rows, k) { return rows.map(function (x) { return x[k]; }); }, n = log.length;
      var isRules = 'That is what the rules say. In this version ' + f.does + '.', isMine = 'That is what this version does. Fill in what the rules say.';
      var names = { level: '`level`', best: '`best`', both: 'both' }, other = w.col === 'level' ? 'best' : 'level';
      var colWrong = w.col === 'both' ? [['level', '`best` differs in that row too.'], ['best', '`level` differs in that row too.']]
        : [[other, '`' + other + '` is the same in the two tables at that row.'], ['both', '`' + other + '` is the same in the two tables at that row.']];
      return {
        spec: { lines: lines, log: log },
        stem: [P(RULES), P('A helper changes the mended function. ' + f.says + ' Trace this version for the log `' + log + '`. A row of the table holds the values at the end of one pass of the loop.'), LINES(lines, null, f.mark)],
        parts: [
          part('The table, for the log `' + log + '`', [
            [seq('`level`, row by row', col(mine.rows, 1), [[col(rules.rows, 1), isRules]]), seq('`best`, row by row', col(mine.rows, 2), [[col(rules.rows, 2), isRules]]),
              num('this version returns', mine.value, [[rules.value, isRules], [mine.rows[n - 1][1], 'Line 10 returns `best`, not `level`.']])],
            [seq('`level` by the rules, row by row', col(rules.rows, 1), [[col(mine.rows, 1), isMine]]), seq('`best` by the rules, row by row', col(rules.rows, 2), [[col(mine.rows, 2), isMine], [col(rules.rows, 1), 'A miss sets the level back. `best` keeps the highest level so far.']])]
          ]),
          part('The first wrong row', [[
            num('row', w.row, [[n, 'The wrong return shows last. Go down the rows from the top: where does a value first differ from the rules?'], w.row < n ? [w.row + 1, 'Look one row higher. Compare the two tables row by row from the top.'] : null]),
            pick('the column that differs', ['level', 'best', 'both'], w.col, colWrong)
          ]], { why: 'The wrong return shows last, but the fault acts in row ' + w.row + '. The first difference is the place to look.' })
        ]
      };
    }
  });

  function printsRun(log) { // the first version with its three prints: every line on the screen, and the pass of the loop that printed it
    var level = 0, best = 0, out = [], jump = '';
    log.split('').forEach(function (x, pass) {
      jump = x;
      if (x === 'Y') { level++; best = Math.max(best, level); out.push({ says: ['A', x, level, best], pass: pass }); }
      out.push({ says: ['B', x, level, best], pass: pass });
    });
    out.push({ says: ['C', jump, level, best], pass: log.length - 1 });
    return out;
  }
  var COUNT_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  kind('B2.1.4', {
    id: 'prints', q: 4, land: 2, form: 'Predict', tag: 'where the print stands', keeps: 'the first version and its log',
    list: logsOf([2, 3, 4]).filter(function (log) { return log !== 'YNY' && printsRun(log).length <= 7; }),
    make: function (r, log) {
      var out = printsRun(log), mended = hiRun(PY.highest, log).rows, extra = r.pick(['Y', 'N']), more = printsRun(log + extra).length;
      var blanks = out.map(function (o, i) {
        var line = o.says, wrong = [], m = mended[o.pass];
        if (m[1] !== line[2] || m[2] !== line[3]) wrong.push([[line[0], line[1], m[1], m[2]], 'This is the first version. Nothing sets `level` back at a miss.']);
        if (line[0] === 'B' && line[1] === 'N') wrong.push([['A', line[1], line[2], line[3]], 'Print A stands inside the `if`, so it runs only for a clean jump.']);
        if (line[0] === 'A') wrong.push([['B', line[1], line[2], line[3]], 'For a clean jump print A runs first, and then print B.']);
        if (line[0] === 'B' && i > 0 && out[i - 1].says[0] === 'A' && out[i + 1].says[0] !== 'C') wrong.push([out[i + 1].says, 'Print B runs in every pass, so it also runs for a clean jump, straight after print A.']);
        if (line[0] === 'C') wrong.push([['C', line[3]], 'Print C shows the same three variables: `jump` still holds the last jump.'], [['C', line[2], line[3]], 'Print C shows the same three variables: `jump` still holds the last jump.']);
        var b = seq('line ' + (i + 1), line, wrong);
        b.d = line.join(' ');
        return b;
      });
      var half = Math.ceil(blanks.length / 2), n = out.length;
      return {
        spec: { log: log, more: log + extra },
        stem: [P('The first version of `highest` has no line that sets the level back at a miss. Three prints, A, B and C, were put into it. The call is `highest("' + log + '")`. Each line on the screen has four items, such as `A Y 1 1`.'),
          CODE('prints', { mark: [8, 9, 10] })],
        parts: [
          part('The ' + COUNT_WORDS[n] + ' lines that the screen shows', [blanks.slice(0, half), blanks.slice(half)]),
          part('One more jump at the end: `highest("' + log + extra + '")`', [[num('lines on the screen', more, extra === 'Y'
            ? [[n + 1, 'A clean jump runs print A and print B: two more lines.'], [n + 3, 'Print C still runs once, after the loop.'], [n, 'One more pass of the loop prints more lines.']]
            : [[n + 2, 'For a miss the `if` is false, so only print B runs: one more line.'], [n, 'Print B runs in every pass, also for a miss.']])]],
            { why: 'Print A runs for each clean jump, print B in every pass, and print C once, after the loop.' })
        ]
      };
    }
  });

  kind('B2.1.4', {
    id: 'pauses', q: 9, land: 3, form: 'Like that also can?', tag: 'the tool', keeps: 'the mended function',
    list: (function () { // logs of six to eight jumps with two or three misses, the first of them after a clean jump
      var out = [], n, i, j, k;
      for (n = 6; n <= 8; n++) for (i = 1; i <= n - 3; i++) for (j = i + 1; j <= n - 1; j++) {
        out.push([n, [i, j]]);
        if (n > 6) for (k = j + 1; k <= n - 1; k++) out.push([n, [i, j, k]]);
      }
      return spread(out, 60);
    })(),
    make: function (r, c) {
      var n = c[0], at = c[1], m = at.length, i = at[0], log = '', k;
      for (k = 0; k < n; k++) log += at.indexOf(k) >= 0 ? 'N' : 'Y';
      var run = hiRun(PY.highest, log), next = log.charAt(i + 1), after = next === 'Y' ? [4, 5, 6] : [4, 5, 9], ys = run.at6.length, lastY = run.at6[ys - 1];
      var before = 'The program pauses before the line runs, so `level` is not yet set back.', count = 'Line 9 runs only for a miss, and the log has ' + COUNT_WORDS[m] + '.';
      var bestThen = at[m - 1] ? run.rows[at[m - 1] - 1][2] : 0;
      return {
        spec: { log: log },
        stem: [P('A breakpoint makes the program pause each time it reaches a line, **before** that line runs. The call is `highest("' + log + '")`, with the mended function.'), CODE('highest', { mark: [] })],
        parts: [
          part('One breakpoint on line 9', [[
            num('pauses', m, [[n, count], [n - m, count], [m === 2 ? 3 : 2, count]]),
            num('`level` at the first pause', run.at9[0], [[0, before], [run.at9[0] + 1, 'Count the clean jumps before the first miss.']]),
            num('`level` at the last pause', run.at9[m - 1], [[0, before], [run.at9[0], 'That was the first pause. Count the clean jumps since the miss before the last one.'], [bestThen, 'That is `best`. A miss sent `level` back to 0, and it has gone up again since then.'], [run.at9[m - 1] + 1, 'Count the clean jumps since the miss before the last one.']])
          ]], { why: 'The pauses show the level that each run of clean jumps reached, just before the miss sets it back.' }),
          part('From the first pause, step on', [[seq('line 9 runs, and then lines', after, next === 'Y'
            ? [[[4, 5, 8], 'The next jump is a Y, so the test on line 5 is true and line 6 runs.'], [[10], 'The log is not over: more jumps follow the first miss.'], [[5, 6, 7], 'After line 9 the loop takes the next jump first: that is line 4.']]
            : [[[4, 5, 8], 'Line 8 says `else:`, and nothing runs there. From the test on line 5, a step goes straight to line 9.'], [[4, 5, 6], 'The next jump is an N, so the test on line 5 is false.'], [[10], 'The log is not over: more jumps follow the first miss.'], [[5, 9, 4], 'After line 9 the loop takes the next jump first: that is line 4.']])]]),
          part('The breakpoint moves to line 6', [[
            num('pauses', ys, [[n, 'Line 6 runs only for a clean jump.'], [m, 'That is the number of pauses on line 9. Line 6 runs for each clean jump.']]),
            num('`level` at the last pause', lastY, [[lastY + 1, 'The program pauses before line 6 runs, so `level` has not gone up yet.'], [run.rows[n - 1][2], 'That is `best`. The question asks for `level`, just before the last clean jump is counted.']])
          ]], { why: 'A breakpoint shows the values before its line runs. The same variable reads one less on line 6 than after it.' })
        ]
      };
    }
  });

  // changes that a helper might make to one line, by line number. tools/fresh_answers.py holds the same list
  var HELPERS = { 2: ['level = 1'], 3: ['best = 1'], 5: ['if jump == "y":', 'if jump != "Y":', 'if jump == "N":'],
    6: ['level = level + 2', 'level = 1', 'level = best + 1', 'best = level + 1'],
    7: ['best = level', 'best = min(best, level)', 'best = best + 1', 'level = max(best, level)'],
    9: ['best = 0', 'level = 1', 'level = level - 1', 'level = best'] };
  var HIDDEN = [[6, 'level = 1'], [6, 'level = best + 1'], [6, 'best = level + 1'], [7, 'best = best + 1'], [9, 'level = 1'], [9, 'level = best']];   // the changes that the questions hide
  function screenOf(lines, log) { return hiRun(lines, log).rows.map(function (x) { return x.join(' '); }); }
  function whoShows(log, screen) { // every change of the list that gives this screen for this log
    var out = [], want = screen.join('|');
    Object.keys(HELPERS).forEach(function (n) { HELPERS[n].forEach(function (t) { if (screenOf(hiWith(Number(n), t), log).join('|') === want) out.push([Number(n), t]); }); });
    return out;
  }
  function otherLines(h, log) { // the other changes of the same line that give another screen for this log
    var screen = screenOf(hiWith(h[0], h[1]), log).join('|');
    return HELPERS[h[0]].filter(function (t) { return screenOf(hiWith(h[0], t), log).join('|') !== screen; });
  }
  function standsOut(right, wrong) { return right.length >= 12 && right.length > 1.3 * Math.max.apply(null, wrong.map(function (t) { return t.length; })); }   // the right choice must not be the only long one
  kind('B2.1.4', {
    id: 'screen', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the print at the end of the loop',
    list: (function () {
      var out = [];
      HIDDEN.forEach(function (h, i) {
        var fit = logsOf([4, 5]).filter(function (log) {
          var screen = screenOf(hiWith(h[0], h[1]), log), who = whoShows(log, screen);
          return log.indexOf('N') >= 0 && log.indexOf('Y') >= 0 && screen.join('|') !== screenOf(PY.highest, log).join('|') && who.every(function (x) { return x[0] === h[0]; })   // one line only can give this screen
            && otherLines(h, log).length >= 2 && !standsOut(h[1], otherLines(h, log).concat([PY.highest[h[0] - 1].trim()]));
        });
        spread(fit, 10).forEach(function (log) { out.push([i, log]); });
      });
      return out;
    })(),
    make: function (r, c) {
      var h = HIDDEN[c[0]], log = c[1], line = h[0], lines = hiWith(line, h[1]), screen = screenOf(lines, log), rules = screenOf(PY.highest, log), row = 0;
      while (screen[row] === rules[row]) row++;
      var was = PY.highest[line - 1].trim(), pool = otherLines(h, log), others = r.sample(pool, 2);
      if (standsOut(h[1], others.concat([was]))) { // take the longest of the other changes, so that the length says nothing
        var big = pool.slice().sort(function (a, b) { return b.length - a.length; })[0];
        others = [big, others[0] === big ? others[1] : others[0]];
      }
      var options = r.shuffle([h[1], was].concat(others)), mine = hiRun(lines, log).rows[row], want = hiRun(PY.highest, log).rows[row];
      var miss = mine[0] === 'N', lineWrong = [[10, 'Line 10 runs once, after the loop. The screen is wrong before that.'], [8, 'Line 8 says `else:`. The line under it is the one that acts for a miss.']];
      if (miss) lineWrong.push([6, 'Row ' + (row + 1) + ' is a miss, and line 6 does not run for a miss.'], [7, 'Row ' + (row + 1) + ' is a miss, and line 7 does not run for a miss.']);
      else lineWrong.push([9, 'Row ' + (row + 1) + ' is a clean jump, and line 9 does not run for a clean jump.'], [line === 6 ? 7 : 6, line === 6 ? 'Look at `level` in row ' + (row + 1) + '. Line 6 is the line that sets it.' : '`level` is right in row ' + (row + 1) + '. Line 7 is the line that sets `best`.']);
      return {
        spec: { log: log, screen: screen, options: options },
        stem: [P(RULES), P('A helper changed **one** line of the mended function, and put `print(jump, level, best)` at the end of each pass of the loop. The call was `highest("' + log + '")`.'),
          TABLE(['row', 'the screen'], screen.map(function (x, i) { return [String(i + 1), '`' + x + '`']; })), CODE('highest', { mark: [], cap: 'The mended function, before the helper changed it' })],
        parts: [
          part('The first wrong row', [[
            num('row', row + 1, [[screen.length, 'Go down the rows from the top, and stop at the first one that breaks the rules.'], row + 2 <= screen.length ? [row + 2, 'Look one row higher. Go down the rows from the top, and stop at the first one that breaks the rules.'] : null]),
            seq('by the rules it says', want, [[mine, 'That is what the screen shows. Fill in what the rules say for this row.']])
          ]]),
          part('The line that the helper changed', [[num('line', line, lineWrong), pick('it now says', options, h[1], [[was, 'That is the line as it was. It gives the rows that the rules say.']])]],
            { why: 'The first wrong row shows which kind of jump the changed line acts on, and which variable it spoils. Each other choice gives another screen for this log.' })
        ]
      };
    }
  });

  // ===================== B2.2.3 Stacks: last in, first out =====================
  function QS(t) { return '"' + t + '"'; }
  function pyList(a) { return '[' + a.map(function (x) { return typeof x === 'number' ? String(x) : QS(x); }).join(', ') + ']'; }
  function andAll(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function longBoxes(blanks) { blanks.forEach(function (f) { if (f.k === 'text') f.w = 'long'; }); return blanks; }   // one width for every box, so that no box says how long its answer is
  // every order of adds (A) and takes (T) in which each take leaves `least` items or more
  function callOrders(adds, takes, least) {
    var out = [];
    (function grow(s, a, t) {
      if (a === adds && t === takes) { out.push(s); return; }
      if (a < adds) grow(s + 'A', a + 1, t);
      if (t < takes && a - t - 1 >= least) grow(s + 'T', a, t + 1);
    })('', 0, 0);
    return out;
  }
  // a line of items: what each take gives, and what is left after it. front: true takes from the front (a queue), false from the back (a stack)
  function lineRun(order, names, front) {
    var line = [], next = 0, takes = [];
    order.split('').forEach(function (c, i) {
      if (c === 'A') line.push(names[next++]);
      else takes.push({ at: i, gives: front ? line.shift() : line.pop(), left: line.slice() });
    });
    return { takes: takes, left: line };
  }
  var DOORS = ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '14'];   // a stool is named by the door that lent it
  var ZERO = 'A door number is text here. Write it as the program shows it, with its 0: ';
  function noZero(d) { return String(Number(d)); }
  function door(l, d, wrong) { return held(l, d, (wrong || []).concat(d.charAt(0) === '0' ? [[noZero(d), ZERO + d + '.']] : [])); }
  function doorRow(l, row, wrong) {
    var plain = row.map(noZero), first = row.filter(function (d) { return d.charAt(0) === '0'; })[0];
    return seq(l, row, (wrong || []).concat(first ? [[plain, ZERO + first + '.']] : []));
  }

  kind('B2.2.3', {
    id: 'calls', q: 1, land: 1, form: 'Trace', tag: 'the calls', keeps: 'the stools and the four calls', of: 60,
    make: function (r) {
      var order = r.pick(callOrders(4, 3, 1).concat(callOrders(5, 3, 1))), names = r.sample(DOORS, order.split('A').length - 1), T = PY.pile_trace, next = 0;
      var lines = [T[0]].concat(order.split('').map(function (c) { return c === 'A' ? T[1].replace('07', names[next++]) : T[3]; }), [T[8]]);
      var run = lineRun(order, names, false), last = lines.length, left = run.left, top = left[left.length - 1];
      var rows = run.takes.map(function (t) {
        var n = t.at + 2, before = t.left.concat([t.gives]), under = t.left[t.left.length - 1];
        return [
          doorRow('after line ' + n + ': the pile, bottom first', t.left, [
            [before, 'Line ' + n + ' pops the top stool, ' + t.gives + '. It is no longer on the pile.'],
            [t.left.slice().reverse(), 'Write the pile from the bottom up, as Python shows a list: the last stool on is at the right.'],
            [before.slice(1), 'A pop takes the top stool, at the right end of the list.']]),
          door('after line ' + n + ': printed', t.gives, [
            [before[0], 'A pop takes the top stool: the one that went on last.'],
            [under, 'The ' + under + ' is on top now. Line ' + n + ' printed the stool that came off.'],
            ['nothing', 'Line ' + n + ' prints what the pop gives back.']])
        ];
      });
      var end = [
        door('line ' + last + ' prints', top, [[left[0], '`pile[-1]` is the top: the last item of the list.'], [run.takes[2].gives, 'The ' + run.takes[2].gives + ' has been popped. Which stool is on top now?']]),
        num('`len(pile)` after it', left.length, [[left.length - 1, 'A peek takes nothing off. The stool of door ' + top + ' is still on the pile.'], [names.length, 'Three stools have gone home.']])
      ];
      longBoxes([].concat.apply([], rows).concat(end));
      return {
        spec: { lines: lines },
        stem: [P('Another evening. The helper takes stools home while guests are still leaving. Trace the program.'), LINES(lines)],
        parts: [part('The pile and the screen after each pop', rows), part('The last line, a peek', [end], { why: 'A peek gives the top item and leaves it on the pile.' })]
      };
    }
  });

  var PEEK = { L: 'pile[-1]', T: 'pile.pop()' };
  kind('B2.2.3', {
    id: 'look', q: 2, land: 1, form: 'Compare', tag: 'the call', keeps: 'one pile and two lines', of: 60,
    make: function (r) {
      var n = r.int(3, 4), pile = r.sample(DOORS, n), pairs = r.sample(['LL', 'LT', 'TL', 'TT'], 2), top = pile[n - 1], under = pile[n - 2];
      var helper = function (name, pair) {
        var takes = pair.split('T').length - 1, took = pair.charAt(0) === 'T', who = 'helper ' + name + ': ', only = 'Helper ' + name + ' only looks. Nothing leaves the pile.';
        return {
          lines: ['x = ' + PEEK[pair.charAt(0)], 'y = ' + PEEK[pair.charAt(1)]],
          blanks: [
            door(who + '`x`', top, [[pile[0], 'The top of the pile is the last item of the list.']]),
            door(who + '`y`', took ? under : top, took
              ? [[top, 'The first line took the ' + top + ' off. The second line finds ' + under + ' on top.'], [pile[0], 'Both lines work at the top of the pile: the right-hand end of the list.']]
              : [[under, 'A look takes nothing off, so the top is still ' + top + '.'], [pile[0], 'Both lines work at the top of the pile: the right-hand end of the list.']]),
            num(who + '`len(pile)` after', n - takes, takes === 0 ? [[n - 1, only], [n - 2, only]]
              : takes === 1 ? [[n, 'One of the two lines is a pop, which takes a stool off.'], [n - 2, 'Only one of the two lines is a pop. The other one only looks.']]
              : [[n, 'Each pop takes a stool off: ' + n + ' ' + MINUS + ' 2.'], [n - 1, 'Two pops, so two stools are gone.']])
          ]
        };
      };
      var A = helper('A', pairs[0]), B = helper('B', pairs[1]), code = function (h) { return ['`' + h.lines[0] + '`', '`' + h.lines[1] + '`']; };
      longBoxes(A.blanks.concat(B.blanks));
      return {
        spec: { pile: 'pile = ' + pyList(pile), a: A.lines, b: B.lines },
        stem: [P('Two helpers start with the same pile, `pile = ' + pyList(pile) + '`. Each runs two lines. `pile[-1]` looks at the top stool, and `pile.pop()` takes it off.'),
          TABLE(['helper', 'first line', 'second line'], [['A'].concat(code(A)), ['B'].concat(code(B))])],
        parts: [part('Helper A', [A.blanks]), part('Helper B', [B.blanks], { why: 'A peek gives the top item and leaves it there. A pop gives the top item and takes it off.' })]
      };
    }
  });

  var ENDS = ['ends with no error', 'stops with an IndexError'];
  kind('B2.2.3', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one pop too many', keeps: 'the worked program', bug: true, of: 60,
    make: function (r) {
      var n = r.int(3, 5), leaving = r.sample(DOORS, n), count = r.pick([n - 1, n + 1, n + 1, n + 2]), S = PY.stools, stops = count > n;
      var edits = [[S[0], 'leaving = ' + pyList(leaving)], [S[5], 'for i in range(' + count + '):']], home = Math.min(count, n), bottom = leaving[0];
      return {
        spec: { lines: edited(S, edits).lines },
        stem: [P('The gecko has changed line 6 of the worked program: the loop counts now. Tonight ' + n + ' stools went out.'), CODE('stools', { edits: edits, mark: [6] })],
        parts: [
          part('What the program prints after its first line', [[
            num('lines of `return to`', home, stops
              ? [[count, 'The pile holds ' + n + ' stools. Pop number ' + (n + 1) + ' finds it empty, so nothing is printed for it.'], [n - 1, n + ' stools were pushed, and each of them comes off.']]
              : [[n, 'The loop runs ' + count + ' times, so it pops ' + count + ' stools, not all ' + n + '.']]),
            pick('then the program', ENDS, ENDS[stops ? 1 : 0], stops
              ? [[ENDS[0], 'The loop asks for ' + count + ' stools, and the pile holds ' + n + '. A pop from an empty list stops the program.']]
              : [[ENDS[1], 'The loop pops ' + count + ' times and the pile holds ' + n + ' stools, so no pop finds it empty.']])
          ]]),
          part('The pile when the program ends or stops', [[
            num('stools still on the pile', stops ? 0 : n - count, stops
              ? [[n, 'Every stool was popped before the program stopped.']]
              : [[0, 'The loop runs only ' + count + ' times. The stool of door ' + bottom + ', at the bottom, is never popped.']])
          ]], { why: stops ? 'In Java the same call, `pile.pop()`, stops with a `NoSuchElementException`. The test of the worked program, `len(pile) > 0`, ends the loop in time.'
            : 'There is no error message, and the stool of door ' + bottom + ' never goes home. The test of the worked program, `len(pile) > 0`, cannot count wrongly.' })
        ]
      };
    }
  });

  kind('B2.2.3', {
    id: 'two', q: 4, land: 2, form: 'Predict', tag: 'the piles', keeps: 'the four stools and the calls', of: 60,
    make: function (r) {
      var a = r.sample(DOORS, 4), keep = r.int(0, 2), W = PY.two, edits = [[W[0], 'a = ' + pyList(a)]].concat(keep ? [[W[2], 'while len(a) > ' + keep + ':']] : []);
      var b = a.slice(keep).reverse(), back = a.slice(0, keep).concat(b);
      return {
        spec: { lines: edited(W, edits).lines },
        stem: [P('Two piles. Line 4 takes the top stool of `a` and puts it on `b`.' + (keep ? ' Line 3 stops the loop early.' : '')), CODE('two', { edits: edits })],
        parts: [
          part('What line 5 prints', [[doorRow('line 5 prints', b, [
            [a.slice(keep), 'Each stool comes off the top of `a` and goes on `b`, so the order turns round.'],
            keep ? [a.slice().reverse(), 'The loop ends when `a` holds ' + many(keep, 'stool', 'stools') + '. Not every stool moves.'] : null])]]),
          part('After the loop', [longBoxes([
            door('on top of `b` is', a[keep], [[a[3], 'The ' + a[3] + ' went onto `b` first, so it is at the bottom of `b`.']]),
            num('`len(a)`', keep, keep ? [[0, 'The loop ends as soon as `len(a) > ' + keep + '` is false: ' + many(keep, 'stool stays', 'stools stay') + ' in `a`.'], [4 - keep, 'That is how many stools moved. Count the stools left in `a`.']]
              : [[4, 'Every stool has moved to `b`.'], [1, 'The loop goes on while `a` holds any stool at all.']])
          ])]),
          part('Then the stools of `b` go back onto `a` in the same way, until `b` is empty', [[doorRow('`a` is now', a, [
            [back, 'Each stool comes off the top of `b`, so the order turns round again.'],
            [a.slice().reverse(), 'That would be one move of every stool. Two moves put the order back.']])]],
            { why: 'One move from pile to pile turns the order round, and two moves put it back.' })
        ]
      };
    }
  });

  // the orders in which n stools can come home when the top one may go home at any time, each with its calls
  function homeOrders(n) {
    var out = {};
    (function go(calls, pile, next, home) {
      if (home.length === n) { out[home.join('')] = calls; return; }
      if (next < n) go(calls.concat('push'), pile.concat(next), next + 1, home);
      if (pile.length) go(calls.concat('pop'), pile.slice(0, -1), next, home.concat(pile[pile.length - 1]));
    })([], [], 0, []);
    return out;
  }
  var HOME4 = homeOrders(4);   // 14 of the 24 orders
  function allOrders(n) { return n === 1 ? [[0]] : [].concat.apply([], allOrders(n - 1).map(function (p) { return range(0, n).map(function (i) { return p.slice(0, i).concat(n - 1, p.slice(i)); }); })); }
  var TIMES = ['', '', ' twice', ' three times', ' four times'];
  function tellCalls(calls, pushed) { // "push 02 and 05, pop, push 07, pop twice"
    var out = [], next = 0, i = 0, j;
    while (i < calls.length) {
      for (j = i; j < calls.length && calls[j] === calls[i]; j++);
      if (calls[i] === 'push') { out.push('push ' + andAll(pushed.slice(next, next + j - i))); next += j - i; } else out.push('pop' + TIMES[j - i]);
      i = j;
    }
    return out.join(', ');
  }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  kind('B2.2.3', {
    id: 'gostan', q: 5, p: 'b', land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the stools and their doors', of: 60,
    make: function (r) {
      var leaving = r.sample(DOORS, 4), key = r.pick(Object.keys(HOME4).filter(function (k) { return k !== '0123' && k !== '3210'; })), calls = HOME4[key];
      var home = key.split('').map(function (i) { return leaving[Number(i)]; }), depth = 0, on = 0, early = calls.slice(0, 4).filter(function (c) { return c === 'push'; }).length;
      calls.forEach(function (c) { on += c === 'push' ? 1 : -1; depth = Math.max(depth, on); });
      var PUSH4 = ['push', 'push', 'push', 'push'], POP4 = ['pop', 'pop', 'pop', 'pop'];
      return {
        spec: { leaving: leaving, home: home },
        stem: [P('Work back from the order in which the stools came home. One evening the guests left in the order ' + leaving.join(', ') + ', and each stool went on the pile when its guest left. The stools came home in the order ' + home.join(', ') + '. Write the eight calls: `push` or `pop`.')],
        parts: [
          part('The eight calls', [
            [seq('calls 1 to 4', calls.slice(0, 4), [
              [PUSH4, 'After four pushes the stools can only come home as ' + leaving.slice().reverse().join(', ') + '.'],
              [['push', 'pop', 'push', 'pop'], 'That sends ' + leaving[0] + ' home first, and ' + leaving[1] + ' second.']])],
            [seq('calls 5 to 8', calls.slice(4), [
              [POP4, 'By call 5 only ' + many(early, 'stool has', 'stools have') + ' been pushed. The ' + leaving[early] + ' still has to go on.']])]
          ], { why: capital(tellCalls(calls, leaving)) + '.' }),
          part('The pile on that evening', [[num('the most stools on the pile at one time', depth, [
            [4, 'A stool went home before the last one came, so the four were never on the pile together.'],
            [depth - 1, 'Count the stools on the pile after each call. The highest count is asked for.'],
            [depth + 1, 'Count the stools on the pile after each call. The highest count is asked for.']])]])
        ]
      };
    }
  });

  var CAN = ['can', 'cannot'];
  kind('B2.2.3', {
    id: 'orders', q: 6, land: 2, form: 'Can or not?', tag: 'the order asked for', keeps: 'stools pushed in one order', of: 60,
    make: function (r) {
      var pushed = r.sample(DOORS, 4), all = allOrders(4).map(function (p) { return p.join(''); });
      var yes = r.sample(all.filter(function (k) { return HOME4[k] && k !== '0123' && k !== '3210'; }), 2), no = r.sample(all.filter(function (k) { return !HOME4[k]; }), 2);
      var D = function (i) { return pushed[Number(i)]; };
      var blank = function (key) {
        var h = key.split(''), label = h.map(D).join(', '), p, q, s;
        if (HOME4[key]) return pick(label, CAN, 'can', [['cannot', 'It can: ' + tellCalls(HOME4[key], pushed) + '.']]);
        for (p = 0; p < 4; p++) for (q = p + 1; q < 4; q++) for (s = q + 1; s < 4; s++) if (h[q] < h[s] && h[s] < h[p]) {
          return pick(label, CAN, 'cannot', [['can', 'When ' + D(h[p]) + ' comes home, ' + D(h[q]) + ' and ' + D(h[s]) + ' must both be on the pile, and ' + D(h[s]) + ' lies above ' + D(h[q]) + '. So ' + D(h[q]) + ' cannot come home before ' + D(h[s]) + '.']]);
        }
        throw new Error('no stool is in the way in ' + key);
      };
      var four = r.shuffle(yes.concat(no)).map(blank);
      return {
        spec: { pushed: pushed, orders: four.map(function (f) { return f.l.split(', '); }) },
        stem: [P('Four stools this time. They go on the pile in the order ' + pushed.join(', ') + '. The helper may take the top stool home at any time, also between two pushes. Can the stools come home in each of these orders?')],
        parts: [part('Choose for each order', [four.slice(0, 2), four.slice(2)],
          { why: 'An order cannot happen when a stool would have to come out from under another one. With four stools, 14 of the 24 orders can happen.' })]
      };
    }
  });

  var KEYED = ['stack', 'queue', 'array', 'index', 'trace', 'deque', 'python', 'string', 'output', 'record'], SLIPS = 'aeiou'.split('');
  var RUDE = /nud|cok|cuk|die|poo|pee/;   // strings that a slip must not make
  function typedRun(keys) { // the eight lines: what is printed, or the number of the key at which the program stops
    var text = [], i;
    for (i = 0; i < keys.length; i++) {
      if (keys.charAt(i) !== '<') text.push(keys.charAt(i));
      else if (text.length) text.pop();
      else return { stops: i + 1 };
    }
    return { says: text.join('') };
  }
  kind('B2.2.3', {
    id: 'keys', q: 8, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'push and pop', of: 60,
    make: function (r) {
      var word, at, k, wrong, back, keys, run, i;
      var slip = function (c) { return c !== word.charAt(at) && c !== wrong.slice(-1); };
      do {
        word = r.pick(KEYED); at = r.int(2, word.length - 1); k = r.int(1, 2); wrong = '';
        for (i = 0; i < k; i++) wrong += r.pick(SLIPS.filter(slip));
        back = r.pick(k === 2 ? [2, 2, 3, 1] : [1, 1, 2]);               // as many backspaces as wrong letters, or one more, or one fewer
        keys = word.slice(0, at) + wrong + new Array(back + 1).join('<') + word.slice(at);
        run = typedRun(keys);
      } while (RUDE.test(keys.replace(/</g, '')) || RUDE.test(run.says));
      var once = keys.replace(/<+/g, '<'), one = typedRun(once).says;   // what a reader gets who takes a run of backspaces for one
      var m1 = r.int(1, 2), j = r.int(0, m1), m2 = r.int(0, 1), deep = m1 - j + m2, letters = r.shuffle('ghkmqvxz'.split(''));
      var second = letters.slice(0, m1).join('') + new Array(j + 1).join('<') + letters.slice(m1, m1 + m2).join('') + new Array(deep + 2).join('<') + letters[3], stop = typedRun(second).stops;
      var T = PY.typed, edits = [[T[0], 'keys = ' + QS(keys)]];
      return {
        spec: { lines: edited(T, edits).lines, second: 'keys = ' + QS(second) },
        stem: [P('A text box keeps the letters of one line in a stack. In `keys`, the sign `<` stands for the backspace key. Line 8 joins the letters of the list into one string.'), CODE('typed', { edits: edits })],
        parts: [
          part('What the program prints', [[said('it prints', run.says, [
            [keys.replace(/</g, ''), 'A `<` is not a letter. It pops the last letter off the stack.'],
            [keys, 'A `<` is not kept. It pops the last letter off the stack.'],
            back > 1 ? [one, 'Each `<` takes one letter off, and there are ' + back + ' in a row.'] : null,
            run.says !== word ? [word, 'That is the word that was meant. Count the `<` signs: there ' + (back === 1 ? 'is' : 'are') + ' ' + back + ', for ' + many(k, 'wrong letter', 'wrong letters') + '.'] : null])]]),
          part('The same program with `keys = ' + QS(second) + '`. Count the keys from 1', [[num('it stops at key number', stop, [
            [second.length, 'The loop does not reach the last key. It stops at the first `<` that finds the stack empty.'],
            [stop - 1, 'Key ' + (stop - 1) + ' is a `<` that still finds a letter on the stack. The next one does not.'],
            [second.indexOf('<') + 1, 'The first `<` finds a letter on the stack and pops it. Go on until a `<` finds the stack empty.']])]],
            { why: 'Line 5 pops from an empty list, and Python stops with an `IndexError`. A test above line 5, `if len(text) > 0:`, lets a backspace in an empty box do nothing.' })
        ]
      };
    }
  });

  // ===================== B2.2.4 Queues: first in, first out =====================
  var BIBS = ['Red', 'Blue', 'Green', 'White', 'Gold', 'Pink', 'Black', 'Orange', 'Purple', 'Brown'];   // a team is named by the colour of its bibs

  kind('B2.2.4', {
    id: 'calls', q: 1, land: 1, form: 'Trace', tag: 'the calls', keeps: 'the teams and the four calls', of: 60,
    make: function (r) {
      var order = r.pick(callOrders(4, 3, 1).concat(callOrders(5, 3, 1))), names = r.sample(BIBS, order.split('A').length - 1), T = PY.queue_trace, next = 0;
      var lines = T.slice(0, 2).concat(order.split('').map(function (c) { return c === 'A' ? T[2].replace('Red', names[next++]) : T[4]; }), [T[9]]);
      var run = lineRun(order, names, true), last = lines.length, left = run.left;
      var rows = run.takes.map(function (t) {
        var n = t.at + 3, before = [t.gives].concat(t.left);
        return [
          seq('after line ' + n + ': the queue, front first', t.left, [
            [before, 'Line ' + n + ' takes a team off the queue and prints it.'],
            [t.left.slice().reverse(), 'Write the queue with its front on the left: the team that joined first.'],
            [before.slice(0, -1), 'A dequeue takes the team at the front, ' + t.gives + '. The newest team stays.']]),
          held('after line ' + n + ': printed', t.gives, [
            [before[before.length - 1], 'A dequeue gives the team at the front: the one that joined first.'],
            [t.left[0], t.left[0] + ' is at the front now. Line ' + n + ' printed the team that left.'],
            ['nothing', 'Line ' + n + ' prints what the dequeue gives back.']])
        ];
      });
      var end = [
        held('line ' + last + ' prints', left[0], [[left[left.length - 1], '`queue[0]` is the front: the team that has waited longest.'], [run.takes[2].gives, run.takes[2].gives + ' has left the queue. Which team is at the front now?']]),
        num('`len(queue)` after it', left.length, [[left.length - 1, '`queue[0]` looks at the front team and leaves it in the queue.'], [names.length, 'Three teams have left the queue.']])
      ];
      longBoxes([].concat.apply([], rows).concat(end));
      return {
        spec: { lines: lines },
        stem: [P('Teams come to the court while matches go on. Trace the program.'), LINES(lines)],
        parts: [part('The queue and the screen after each dequeue', rows), part('The last line, which looks at the front', [end], { why: '`queue[0]` gives the front item and leaves it in the queue.' })]
      };
    }
  });

  kind('B2.2.4', {
    id: 'compare', q: 2, land: 1, form: 'Compare', tag: 'the structure', keeps: 'the same six calls', of: 60,
    make: function (r) {
      var orders = callOrders(3, 3, 0), order = r.pick(orders.concat(orders.filter(function (o) { return o !== 'ATATAT'; }))), names = r.sample(BIBS, 3), next = 0;
      var calls = order.split('').map(function (c) { return c === 'A' ? 'add ' + QS(names[next++]) : 'take'; });
      var gives = function (t) { return t.gives; }, a = lineRun(order, names, false).takes.map(gives), b = lineRun(order, names, true).takes.map(gives);
      var agree = range(0, 3).filter(function (i) { return a[i] === b[i]; }), same = agree.length, nth = ['first', 'second', 'third'];
      return {
        spec: { calls: calls },
        stem: [P('Two helpers run the same six calls: ' + calls.join(', ') + '. Both add at the back, with `append`.'),
          TABLE(['helper', 'keeps the teams in', 'takes with'], [['A', 'a list', '`pop()`'], ['B', 'a deque', '`popleft()`']])],
        parts: [
          part('Helper A', [[seq('helper A: the three takes', a, [
            [b, 'That is helper B. `pop()` takes the last item of the list: the team that came last.'],
            [names.slice().reverse(), 'Go through the six calls in order. Not every team has been added when the first take comes.']])]]),
          part('Helper B', [[seq('helper B: the three takes', b, [
            [a, 'That is helper A. `popleft()` takes the item at the front: the team that came first.'],
            [names.slice().reverse(), 'A queue serves the teams in the order in which they came.']])]]),
          part('Takes at which the two helpers serve the same team', [[num('takes that give the same team', same, [
            [3 - same, 'Count the takes where the two rows name the same team, not the takes where they differ.']])]],
            { why: 'Helper A is a stack: each take gives the newest team that waits. Helper B is a queue: each take gives the team that has waited longest. '
              + (same === 3 ? 'Here no more than one team waits at any take, so the two rules give the same team each time.'
                : same ? 'Here they name the same team at the ' + nth[agree[0]] + ' take only.' : 'Here they never name the same team.') })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'sabo', q: 3, land: 1, form: 'Sabo', tag: 'one call', keeps: 'the worked program', bug: true, of: 60,
    make: function (r) {
      var n = r.int(4, 5), teams = r.sample(BIBS, n), back = teams.slice().reverse(), C = PY.court, edits = [[C[1], 'teams = ' + pyList(teams)], ['queue.popleft()', 'queue.pop()']];
      return {
        spec: { lines: edited(C, edits).lines },
        stem: [P('The gecko has changed line 8 of the worked program: it takes with `pop()` now. Tonight ' + n + ' teams wait.'), CODE('court', { edits: edits, mark: [8] })],
        parts: [
          part('What the program prints', [[
            said('the first line of the screen', teams[0] + ' ' + n, [
              [back[0] + ' ' + n, 'Line 6 looks at `queue[0]`, the front of the queue. The changed call comes later.'],
              [teams[0], 'Line 6 prints two things: the front team, then the number of teams.']]),
            seq('then the order on court', back, [[teams, 'That is the order with `popleft()`. On a deque, `pop()` takes from the other end.']])
          ]]),
          part('No error message, and a wrong order', [longBoxes([
            words('the queue has become a', ['stack', 'a stack', 'LIFO'], [
              ['queue', 'A queue serves the team that came first. This one serves the newest team first.'],
              ['list', 'It is a deque still. Which structure serves the newest item first?'],
              ['deque', 'It is a deque still. Which structure serves the newest item first?']], 'stack'),
            held('the team that should complain', teams[0], [[back[0], back[0] + ' came last and plays first. Which team came first and now plays last?']])
          ])], { why: '`pop()` takes the newest team from the back. ' + teams[0] + ' came first and plays last. In Java, `queue.pop()` on a `Queue<String>` does not compile.' })
        ]
      };
    }
  });

  // winner stays, and the loser joins the back. stays, comes: the first match. line: the teams that wait, front first
  function roundRun(stays, comes, line, winners) {
    var q = line.slice(), says = [stays + ' v ' + comes], losers = [];
    winners.forEach(function (w) {
      if (w !== stays && w !== comes) throw new Error(w + ' is not on court');
      var loser = w === stays ? comes : stays;
      q.push(loser);
      losers.push(loser);
      stays = w;
      comes = q.shift();
      says.push(stays + ' v ' + comes);
    });
    return { says: says, line: q, stays: stays, comes: comes, losers: losers };
  }
  function evening(r, names, matches) { // winners drawn by chance for that many matches
    var winners = [], run, i;
    for (i = 0; i < matches; i++) { run = roundRun(names[0], names[1], names.slice(2), winners); winners.push(r.bool() ? run.stays : run.comes); }
    return winners;
  }
  kind('B2.2.4', {
    id: 'round', q: 4, land: 2, form: 'Predict', tag: 'the rule', keeps: 'the queue and its calls', of: 60,
    make: function (r) {
      var waits = r.int(2, 4), names = r.sample(BIBS, waits + 2), line = names.slice(2), minutes = r.pick([4, 5, 6, 8, 10]), winners = evening(r, names, 3);
      var run = roundRun(names[0], names[1], line, winners), R = PY.round, first = run.losers[0], nth = ['second line printed', 'third line', 'fourth line'];
      var edits = [[R[1], 'queue = deque(' + pyList(line) + ')'], [R[2], 'stays = ' + QS(names[0])], [R[3], 'comes = ' + QS(names[1])], [R[5], 'for winner in ' + pyList(winners) + ':']];
      var front = 'Count the teams in front of ' + first + ' when it joins the back: one comes on for each match.';
      var predicted = sameWidth(winners.map(function (w, k) {
        var m = run.says[k + 1].split(' v '), loser = run.losers[k];
        return said('the ' + nth[k], run.says[k + 1], [
          [m[1] + ' v ' + m[0], 'The match is right. Line 13 prints the team that stays on court first.'],
          [loser + ' v ' + m[1], w + ' won match ' + (k + 1) + '. The winner stays on, and ' + loser + ' joins the back of the line.'],
          [m[0] + ' v ' + loser, loser + ' lost, so it joins the back of the line. The team at the front comes on.']]);
      }));
      return {
        spec: { lines: edited(R, edits).lines, minutes: minutes },
        stem: [P('The winner stays, and the loser joins the back of the line. `stays` is the team that stays on court, and `comes` is the team that comes on. Line 6 holds the winners of three matches. A match lasts ' + minutes + ' minutes.'), CODE('round', { edits: edits })],
        parts: [
          part('Line 5 prints `' + run.says[0] + '`. The next three lines', [predicted], { why: 'The winners are ' + andAll(winners) + '. Each loser joins the back, and the team at the front comes on.' }),
          part('The queue after the loop', [[seq('the queue, front first', run.line, [
            [run.line.slice().reverse(), 'Write the queue with its front on the left: the team that has waited longest.'],
            [[run.comes].concat(run.line), run.comes + ' came on for the last match that is printed. It is on court, not in the line.'],
            [line, 'That is the queue at the start. Each match takes one team from the front and puts one at the back.']])]]),
          part(first + ' loses match 1. How long it sits out', [[
            num('matches that ' + first + ' sits out', waits, [
              [waits + 1, waits + ' teams were in front of ' + first + ' when it joined the back, and one comes on for each match.'],
              [waits + 2, (waits + 2) + ' teams take turns, and two of them are on court.'],
              [waits - 1, front]]),
            num('minutes that it waits', waits * minutes, [
              [(waits + 1) * minutes, 'That would be ' + (waits + 1) + ' matches. ' + front],
              [(waits - 1) * minutes, 'That would be ' + many(waits - 1, 'match', 'matches') + '. ' + front],
              [waits, 'That is the number of matches. A match lasts ' + minutes + ' minutes.']])
          ]], { why: andAll(line) + ' are in front of ' + first + ', and one of them comes on for each match. ' + first + ' is at the front again after match ' + (waits + 1) + ', so it plays in match ' + (waits + 2) + '.' })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'back', q: 5, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the rule of question 4', of: 60,
    make: function (r) {
      var waits = r.int(2, 3), shown = r.int(5, 6), names = r.sample(BIBS, waits + 2), line = names.slice(2), winners = evening(r, names, shown);
      var run = roundRun(names[0], names[1], line, winners), matches = run.says.slice(0, shown), next = run.comes, lost = shown - waits, last = matches[shown - 1].split(' v ');
      var known = winners.slice(0, shown - 1), stayed = matches.slice(0, shown - 1).map(function (m) { return m.split(' v ')[0]; }), came = matches.slice(1).map(function (m) { return m.split(' v ')[1]; });
      if (run.losers.slice(0, shown - 1).lastIndexOf(next) !== lost - 1) throw new Error('the team that comes on did not lose match ' + lost);
      return {
        spec: { matches: matches, waits: waits },
        stem: [P('Work back from the matches. Another evening, ' + (waits + 2) + ' teams played by the same rule: the winner stays, and the loser joins the back of the line. From match 2 on, the team that stayed on court is named first.'),
          TABLE(['match', 'on court'], matches.map(function (m, i) { return [String(i + 1), m]; }))],
        parts: [
          part('The winners of matches 1 to ' + (shown - 1), [[seq('the winners', known, [
            [stayed, 'Those teams stayed on for each match. The winner of a match is the team that stays on for the next one.'],
            [came, 'Those teams came on from the line. The winner of a match is named first in the next match.']])]],
            { why: 'The team named first in the next match is the winner.' }),
          part('The line at the start', [[seq(waits + ' teams, front first', line, [
            [line.slice().reverse(), 'Front first. The team that came on for match 2 was at the front.'],
            [[names[1]].concat(line.slice(0, -1)), names[1] + ' played in match 1, so it was on court. ' + waits + ' other teams waited.']])]],
            { why: 'The teams that come on in matches 2 to ' + (waits + 1) + ' are the line at the start, front first.' }),
          part('The team that comes on for match ' + (shown + 1), [longBoxes([
            held('the team', next, [
              [last[0], last[0] + ' plays in match ' + shown + ', so it is on court. Which team has waited longest in the line?'],
              [last[1], last[1] + ' plays in match ' + shown + ', so it is on court. Which team has waited longest in the line?'],
              [run.losers[shown - 2], run.losers[shown - 2] + ' lost match ' + (shown - 1) + '. Another team has waited longer.']]),
            num('it has waited since it lost match', lost, [
              [shown, 'The loser of match ' + shown + ' joins the back of the line. The team that comes on is at the front.'],
              [lost + 1, run.losers[lost] + ' lost match ' + (lost + 1) + '. The team at the front lost before that.'],
              lost > 1 ? [lost - 1, run.losers[lost - 2] + ' lost match ' + (lost - 1) + ', and it has come on again already, in match ' + shown + '.'] : null])
          ])], { why: 'A loser waits behind ' + waits + ' teams, so it sits out ' + waits + ' matches. The team that comes on for match ' + (shown + 1) + ' lost match ' + lost + '.' })
        ]
      };
    }
  });

  function bufferRun(arrive, late) { // one frame is shown at each tick that has one. late: the frames of a tick count only from the next tick
    var waiting = 0, says = [];
    arrive.forEach(function (n) {
      if (!late) waiting += n;
      if (waiting > 0) { waiting--; says.push('show'); } else says.push('wait');
      if (late) waiting += n;
    });
    return { says: says, left: waiting };
  }
  function showsNew(arrive) { return arrive.map(function (n) { return n > 0 ? 'show' : 'wait'; }); }   // the wrong reading: a frame is shown only at a tick that brings one
  // every evening of six ticks that starts with a frame, brings 3 to 7 frames, freezes at least once and is not read rightly by the wrong reading
  var BUFFERS = (function grow(head) {
    if (head.length === 6) { var t = sum(head), says = bufferRun(head).says; return head[0] > 0 && t >= 3 && t <= 7 && says.indexOf('wait') >= 0 && !sameList(showsNew(head), says) ? [head] : []; }
    return [].concat.apply([], [0, 1, 2, 3].map(function (n) { return grow(head.concat(n)); }));
  })([]);
  kind('B2.2.4', {
    id: 'buffer', q: 8, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'enqueue and dequeue', list: BUFFERS,
    make: function (r, arrive) {
      var run = bufferRun(arrive), naive = showsNew(arrive), total = sum(arrive);
      var freezes = run.says.filter(function (s) { return s === 'wait'; }).length, shows = 6 - freezes, zeros = arrive.filter(function (n) { return n === 0; }).length;
      var B = PY.buffer, edits = [[B[2], 'arrive = ' + pyList(arrive)]];
      return {
        spec: { lines: edited(B, edits).lines },
        stem: [P('A video arrives in frames, which wait in a queue. At each tick the player shows one frame, or the video freezes. `arrive` holds the number of frames that come in at each of six ticks.'), CODE('buffer', { edits: edits })],
        parts: [
          part('What the program prints', [[seq('the six lines of the screen', run.says, [
            [naive, 'A frame that came earlier waits in the queue. A tick with no new frame can still show one.'],
            [bufferRun(arrive, true).says, 'The frames of a tick arrive before the test of line 7, so one of them is shown in that same tick.']])]]),
          part('Freezes, and frames that still wait', [[
            num('times that the video freezes', freezes, [
              [zeros, 'A tick with no new frame freezes only when the queue is empty too.'],
              [shows, 'That is how often a frame is shown. Count the lines that say `wait`.']]),
            num('frames in the queue at the end', run.left, [
              [total, 'One frame leaves the queue at each tick that shows one.'],
              total - 6 >= 0 ? [total - 6, 'A tick that freezes shows no frame. Only ' + many(shows, 'frame was', 'frames were') + ' shown.'] : null])
          ]], { why: many(total, 'frame', 'frames') + ' came, and ' + many(shows, 'was', 'were') + ' shown: one at each tick that did not freeze.' })
        ]
      };
    }
  });

  kind('B2.2.4', {
    id: 'moves', q: 9, land: 3, form: 'Why like that?', tag: 'the tools', keeps: 'a plain list, and `pop(0)`', of: 60,
    make: function (r) {
      var n = r.int(4, 6), teams = r.sample(BIBS, n), at = r.int(1, n - 1), team = teams[at], big = r.pick([100, 200, 500, 2000, 5000]), small = r.int(5, 8), all = small * (small - 1) / 2;
      return {
        spec: { teams: teams, team: team, many: big, small: small },
        stem: [P('A plain list can serve as a queue too. Take `teams = ' + pyList(teams) + '`, where `teams.pop(0)` takes out the front team.')],
        parts: [
          part('After one `teams.pop(0)`', [[
            num(QS(team) + ' is at index', at - 1, [[at, team + ' was at index ' + at + '. The front team has gone, and a list keeps no empty place at its front.']]),
            num('teams that have moved one place', n - 1, [
              [n, teams[0] + ' has left the list. Count the teams behind it.'],
              [1, 'Every team behind ' + teams[0] + ' moves up one place, not ' + teams[1] + ' alone.'],
              [0, 'A list keeps no empty place at its front, so the teams behind ' + teams[0] + ' all move up.']])
          ]]),
          part('With ' + nf(big) + ' teams in the list', [[num('teams that one `pop(0)` moves', big - 1, [
            [big, 'The team that leaves does not move up. The teams behind it do.'],
            [1, 'Every team behind the front one moves up one place.']])]]),
          part('To empty a list of ' + small + ' teams from the front, one `pop(0)` at a time', [[num('moves in all', all, [
            [small * (small - 1), 'The list gets shorter. The first call moves ' + (small - 1) + ' teams, the next one ' + (small - 2) + ', and so on.'],
            [small - 1, 'That is the first call alone. Add the moves of every call until the list is empty.'],
            [all + small, 'The team that leaves does not move. The first call moves ' + (small - 1) + ' teams, not ' + small + '.']])]],
            { why: range(0, small).reverse().join(' + ') + ' = ' + all + ' moves. A deque takes its front item off and moves none of the others.' })
        ]
      };
    }
  });

  // ===================== B2.2.2 Arrays and lists (1D and 2D) =====================
  var JUMP = JSON.parse(PY.game[0].replace('jump = ', '')), LAST = JUMP.length - 1;                 // the game's list, as the book prints it
  var BOARD = JSON.parse(PY.floor.slice(0, 4).join(' ').replace('board = ', ''));                    // 4 rows of 5 flats
  function jumpStrip() { return ROW(JUMP, 'The list `jump`, with the index under each item', 'items'); }
  function boardLines() { return LINES(PY.floor.slice(0, 4)); }
  function isFoot(i) { return JUMP[i] > i; }
  function footOrMouth(i) { return 'Place ' + i + ' is the ' + (isFoot(i) ? 'foot of a staircase' : 'mouth of a chute'); }
  function fromZero(i) { return 'Count the indexes from 0: index ' + i + ' is item number ' + (i + 1) + '.'; }
  var SPECIAL = range(0, LAST + 1).filter(function (i) { return JUMP[i] !== i; });                   // the feet and the mouths
  var ENDS_ON = SPECIAL.map(function (i) { return JUMP[i]; });                                       // the flats where a staircase or a chute ends: each sits at two indexes
  var PLAIN = range(1, LAST + 1).filter(function (i) { return JUMP[i] === i; });

  kind('B2.2.2', {
    id: 'ask', q: 1, land: 1, form: 'Compare', tag: 'the question', keeps: 'the list `jump`', of: 60,
    make: function (r) {
      var asked = r.shuffle([r.pick(SPECIAL.filter(isFoot)), r.pick(SPECIAL.filter(function (i) { return !isFoot(i); })), r.pick(PLAIN)]);
      var twice = r.pick(ENDS_ON), at = range(0, LAST + 1).filter(function (i) { return JUMP[i] === twice; }), from = at.filter(function (i) { return i !== twice; })[0];
      var other = r.bool() ? r.pick(SPECIAL) : r.pick(PLAIN.filter(function (i) { return ENDS_ON.indexOf(i) < 0; })), count = JUMP.filter(function (v) { return v === other; }).length;
      var row = seq('`' + twice + '` sits at the indexes', at, [
        [[twice], 'There is a second ' + twice + ': the ' + (isFoot(from) ? 'staircase' : 'chute') + ' from place ' + from + ' ends on flat ' + twice + '.'],
        [at.map(function (i) { return i + 1; }), 'Count the indexes from 0: the first item has index 0.']]);
      row.set = true;
      return {
        spec: { index: asked, twice: twice, other: other },
        stem: [P('A program can put two kinds of question to the list `jump`.'), jumpStrip()],
        parts: [
          part('By index', [asked.map(function (i) {
            return num('`jump[' + i + ']`', JUMP[i], [[JUMP[i] !== i ? i : null, footOrMouth(i) + '. The value at index ' + i + ' is where the counter ends.'], [JUMP[i - 1], fromZero(i)]]);
          })]),
          part('By value', [[row, num('the number of indexes that hold the value `' + other + '`', count, count
            ? [[0, 'Index ' + other + ' holds the value ' + other + ': no staircase or chute starts there.'], [2, 'No staircase or chute ends on flat ' + other + ', so the value sits at its own index only.']]
            : [[1, 'At index ' + other + ' sits the value ' + JUMP[other] + ', because ' + footOrMouth(other).replace('Place', 'place') + '. No item has the value ' + other + '.']])]],
            { why: 'An index goes straight to one place. A value could be anywhere, more than once or not at all, so the program must look along the list.' })
        ]
      };
    }
  });

  function rollsOf(n) { return n === 0 ? [[]] : [].concat.apply([], rollsOf(n - 1).map(function (head) { return [1, 2, 3, 4, 5, 6].map(function (x) { return head.concat(x); }); })); }
  // a game: the index that line 6 asks for and the place after each roll. stop: the roll, counted from 1, whose index is past the end
  function gameRun(rolls) {
    var place = 0, asked = [], places = [], i;
    for (i = 0; i < rolls.length; i++) {
      if (place + rolls[i] > LAST) return { asked: asked, places: places, stop: i + 1, index: place + rolls[i] };
      asked.push(place + rolls[i]);
      place = JUMP[place + rolls[i]];
      places.push(place);
    }
    return { asked: asked, places: places, stop: 0 };
  }
  function jumpsIn(g) { return g.asked.filter(function (a, i) { return a !== g.places[i]; }).length; }
  function sumsOf(rolls) { return rolls.map(function (x, i) { return sum(rolls.slice(0, i + 1)); }); }
  // games of three to five rolls that stay on the board and meet two staircases or chutes or more, but not the book's own two
  var GAMES = [].concat(rollsOf(3), rollsOf(4), rollsOf(5)).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && jumpsIn(g) >= 2 && ['6,2,5,6', '3,4,6,2,5'].indexOf(String(rolls)) < 0; });

  kind('B2.2.2', {
    id: 'rolls', q: 2, land: 1, form: 'Trace', tag: 'the rolls', keeps: 'the board and the nine lines', of: 60,
    make: function (r) {
      var rolls = r.pick(GAMES), g = gameRun(rolls), n = rolls.length, G = PY.game, edits = [[G[1], 'rolls = ' + pyList(rolls)]], sums = sumsOf(rolls);
      var moved = 'A staircase or a chute moves the counter, and the next roll starts from the new place.';
      return {
        spec: { lines: edited(G, edits).lines },
        stem: [P('A new game. Trace lines 5 to 7.'), jumpStrip(), CODE('game', { edits: edits })],
        parts: [
          part('For each roll', [
            [seq('`place + roll`, the index that line 6 asks for', g.asked, [[sums, moved], [g.places, 'Those are the places after each move. Line 6 first asks for the index `place + roll`.']])],
            [seq('`place`, which line 7 adds to `trail`', g.places, [[g.asked, 'Line 6 stores the value at that index. At the foot of a staircase or the mouth of a chute, the value is another place.'], [sums, moved]])]
          ]),
          part('After the loop', [[
            num('`trail[0]`', g.places[0], [[g.asked[0], 'That is the index that the first roll asks for. `trail` holds the place after the move.'], [g.places[n - 1], '`trail[0]` is the first item of the list.'], [rolls[0], 'That is the first roll. `trail` holds places.']]),
            num('`len(trail)`', n, [[g.places[n - 1], 'That is the last place. `len` counts the items: one for each roll.'], [n - 1, 'That is the last index. `len` counts the items: one for each roll.']]),
            num('the index of the last item of `trail`, counted from 0', n - 1, [[n, 'The indexes start at 0, so the last of ' + n + ' items has index ' + (n - 1) + '.']])
          ]])
        ]
      };
    }
  });

  // games that end near the top: the next roll can ask for an index past the end
  var NEAR_HOME = [].concat(rollsOf(2), rollsOf(3), rollsOf(4)).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && g.places[rolls.length - 1] >= LAST - 5; });
  kind('B2.2.2', {
    id: 'past', q: 3, land: 1, form: 'Sabo', tag: 'one roll too many', keeps: 'the worked game', bug: true, of: 60,
    make: function (r) {
      var head = r.pick(NEAR_HOME), g = gameRun(head), place = g.places[head.length - 1], over = r.pick(range(1, 7).filter(function (x) { return place + x > LAST; }));
      var rolls = head.concat([over], range(0, r.int(0, 2)).map(function () { return r.int(1, 6); })), n = rolls.length, k = head.length + 1, index = place + over;
      var G = PY.game, edits = [[G[1], 'rolls = ' + pyList(rolls)]];
      return {
        spec: { lines: edited(G, edits).lines },
        stem: [P('The gecko has written a new line 2, and the program stops with an error.'), jumpStrip(), CODE('game', { edits: edits })],
        parts: [
          part('Where the program stops', [[
            num('it stops at roll number', k, [
              [k < n ? n : null, 'The loop does not get to the last roll. Find the first roll for which `place + roll` is past the last index, ' + LAST + '.'],
              [k - 1, 'Roll ' + (k - 1) + ' still finds its item: index ' + g.asked[k - 2] + ' is in the list.']]),
            num('at that roll, line 6 asks for index', index, [
              [over, 'That is the roll. Line 6 asks for index `place + roll`, and the counter is on ' + place + '.'],
              [LAST, 'Index ' + LAST + ' is the last item, and it is there. Line 6 asks for an index past it.'],
              [JUMP.length, 'That is the length of `jump`. Line 6 asks for index `place + roll`: ' + place + ' + ' + over + '.']])
          ]]),
          part('When it stops', [[
            num('`len(trail)`', k - 1, [
              [k, 'At roll ' + k + ', line 6 stops the program before line 7 can add a place.'],
              [n, 'The program stops at roll ' + k + '. The rolls after it are never used.'],
              [0, 'The places of the first ' + (k - 1) + ' rolls are in `trail`. A program that stops does not empty its lists.']]),
            num('the last place in `trail`', place, [
              [index, 'There is no place ' + index + '. Line 6 stopped before `place` could change.'],
              [LAST, 'The counter is on ' + place + '. It never reaches flat ' + LAST + '.']])
          ]], { why: 'The indexes of `jump` are 0 to ' + LAST + '. At roll ' + k + ' line 6 asks for index ' + index + ', so Python stops there with an `IndexError`. Lines 8 and 9 never run, and nothing is printed.' })
        ]
      };
    }
  });

  var TRAILS = rollsOf(4).filter(function (rolls) { var g = gameRun(rolls); return !g.stop && jumpsIn(g) >= 2 && String(rolls) !== '1,4,5,4'; });   // not the book's own trail
  kind('B2.2.2', {
    id: 'trail', q: 4, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the board and its `jump`', of: 60,
    make: function (r) {
      var rolls = r.pick(TRAILS), g = gameRun(rolls), before = function (i) { return i ? g.places[i - 1] : 0; };
      var gaps = g.places.map(function (p, i) { return p - before(i); });
      return {
        spec: { trail: g.places },
        stem: [P('Work back from the trail. A game of four rolls left `trail = ' + pyList(g.places) + '`. The counter started on place 0, and each move was `place = jump[place + roll]`.'), jumpStrip()],
        parts: [
          part('The index that `jump` was asked for at each roll', [[seq('the four indexes', g.asked, [
            [g.places, 'Those are the values that `jump` gave back. Where the counter jumped, the index was the foot of a staircase or the mouth of a chute.']])]]),
          part('The rolls', [[seq('the four rolls', rolls, [
            [gaps, 'A roll is from 1 to 6. A bigger step, or a step back, is a staircase or a chute: take the index that was asked for, less the place before.']])]],
            { why: rolls.map(function (x, i) { return g.asked[i] + ' ' + MINUS + ' ' + before(i) + ' = ' + x; }).join(', ') + '. No other rolls leave this trail.' })
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'cells', q: 5, land: 2, form: 'Predict', tag: 'the shape', keeps: 'the same 20 flats', of: 60,
    make: function (r) {
      var R = BOARD.length, C = BOARD[0].length, all = [], fr, fc;
      BOARD.forEach(function (line, i) { line.forEach(function (v, j) { all.push([i, j]); }); });
      var cells = r.sample(all, 4), row = r.int(0, R - 1), flat = r.int(1, R * C);
      BOARD.forEach(function (line, i) { if (line.indexOf(flat) >= 0) { fr = i; fc = line.indexOf(flat); } });
      var cell = function (rc) {
        var i = rc[0], j = rc[1];
        return num('`board[' + i + '][' + j + ']`', BOARD[i][j], [
          [BOARD[j] && BOARD[j][i], 'The row comes first: row ' + i + ', then column ' + j + '.'],
          [BOARD[R - 1 - i][j], 'Row 0 is the top line of the listing, `' + pyList(BOARD[0]) + '`.'],
          [i && j ? BOARD[i - 1][j - 1] : null, 'Count the rows and the columns from 0.'],
          [BOARD[i][C - 1 - j], 'Column 0 is the left end of the row, as the listing writes it.']]);
      };
      return {
        spec: { cells: cells, row: row, flat: flat },
        stem: [P('The list of lists `board` holds the ' + R * C + ' flats of the block, row by row. Predict each value.'), boardLines()],
        parts: [
          part('Four flats', [[cell(cells[0]), cell(cells[1])], [cell(cells[2]), cell(cells[3])]]),
          part('A whole row, and where a flat is', [[
            seq('`board[' + row + ']`', BOARD[row], [
              [BOARD[R - 1 - row], 'Row 0 is the top line of the listing.'],
              [BOARD.map(function (line) { return line[row]; }), '`board[' + row + ']` is one inner list: a whole row of ' + C + ' flats.']]),
            seq('flat ' + flat + ' is `board[r][c]`: r, c', [fr, fc], [
              [[fc, fr], 'The row comes first, then the column.'],
              [[R - 1 - fr, fc], 'Row 0 is the top line of the listing, so the ground floor is row ' + (R - 1) + '.'],
              [[fr + 1, fc + 1], 'Count the rows and the columns from 0.']])
          ]], { why: '`board` is a list of ' + R + ' rows, and each row is a list of ' + C + ' flats. The first index picks the row, and the second picks the flat in it.' })
        ]
      };
    }
  });

  function walkSeen(byColumn) { // the list `seen` after each of the two walks
    var seen = [], i, j;
    if (byColumn) { for (j = 0; j < BOARD[0].length; j++) for (i = 0; i < BOARD.length; i++) seen.push(BOARD[i][j]); }
    else for (i = 0; i < BOARD.length; i++) for (j = 0; j < BOARD[i].length; j++) seen.push(BOARD[i][j]);
    return seen;
  }
  // every two indexes at which the two walks hold different flats
  var WALK_PAIRS = (function () {
    var A = walkSeen(false), B = walkSeen(true), differ = range(1, A.length).filter(function (k) { return A[k] !== B[k]; }), out = [];
    differ.forEach(function (a) { differ.forEach(function (b) { if (a < b) out.push([a, b]); }); });
    return out;
  })();
  kind('B2.2.2', {
    id: 'walks', q: 6, land: 2, form: 'Trace', tag: 'the outer loop', keeps: 'the board and the inner line', list: WALK_PAIRS,
    make: function (r, ks) {
      var A = walkSeen(false), B = walkSeen(true), flat = r.pick(A.filter(function (v) { return A.indexOf(v) !== B.indexOf(v); }));
      var isA = 'In walk A the outer loop takes a row, and the inner loop goes along it.', isB = 'In walk B the outer loop takes a column, and the inner loop goes down the rows.';
      var at = function (name, mine, theirs, say, k) {
        return num('walk ' + name + ': `seen[' + k + ']`', mine[k], [[theirs[k], 'That is walk ' + (name === 'A' ? 'B' : 'A') + '. ' + say], [mine[k - 1], fromZero(k)]]);
      };
      var where = function (name, mine, theirs, say) {
        return num('walk ' + name + ': its index', mine.indexOf(flat), [[theirs.indexOf(flat), 'That is walk ' + (name === 'A' ? 'B' : 'A') + '. ' + say], [mine.indexOf(flat) + 1, 'Count the indexes from 0: the first item of `seen` has index 0.']]);
      };
      return {
        spec: { ks: ks, flat: flat },
        stem: [P('Two walks through `board`. Both start with an empty list `seen`, and line 4 is the same in both.'), boardLines(), CODE('walk', { cap: 'Walk A' }), CODE('walk_cols', { cap: 'Walk B' })],
        parts: [
          part('After walk A', [[at('A', A, B, isA, ks[0]), at('A', A, B, isA, ks[1])]]),
          part('After walk B', [[at('B', B, A, isB, ks[0]), at('B', B, A, isB, ks[1])]]),
          part('The index of flat ' + flat + ' in `seen`', [[where('A', A, B, isA), where('B', B, A, isB)]],
            { why: 'Line 4 runs ' + A.length + ' times in each walk, once for each flat. Walk A goes along each corridor in turn, and walk B goes down each column.' })
        ]
      };
    }
  });

  var STOPS_PY = ['stops', 'stop', 'it stops', 'error', 'IndexError'], STOPS_JV = ['stops', 'stop', 'it stops', 'error', 'exception'];
  function valueOrStops(l, value, java, wrong) { // a blank that takes a value, or the word "stops" when value is null
    var stops = value === null, forms = (stops ? (java ? STOPS_JV : STOPS_PY) : [String(value)]).map(loose);
    return text(l, forms, (wrong || []).map(function (w) { return w && w[0] !== null && w[0] !== undefined ? [loose(String(w[0])), w[1]] : null; }), stops ? 'stops' : String(value));
  }
  function pyAt(i, j) { // what Python reads at board[i][j]: a negative index counts from the end. null: it stops
    var R = BOARD.length, C = BOARD[0].length;
    return i < -R || i >= R || j < -C || j >= C ? null : BOARD[(i + R) % R][(j + C) % C];
  }
  function javaAt(i, j) { return i >= 0 && i < BOARD.length && j >= 0 && j < BOARD[0].length ? BOARD[i][j] : null; }
  kind('B2.2.2', {
    id: 'inside', q: 7, land: 2, form: 'Can or not?', tag: 'the index', keeps: 'a board of 4 rows by 5 columns', of: 60,
    make: function (r) {
      var R = BOARD.length, C = BOARD[0].length, row = function () { return r.int(0, R - 1); }, col = function () { return r.int(0, C - 1); };
      var negative = function () { return r.pick([[-r.int(1, R), col()], [-r.int(1, R), col()], [row(), -r.int(1, C)], [-r.int(1, R), -r.int(1, C)]]); };
      var items;
      do { // one inside, one past the end, one below 0, and one more: four that differ
        items = r.shuffle([
          [row(), col()],
          r.bool() ? [R, col()] : [row(), C],
          negative(),
          r.pick([negative(), [-R - 1, col()], [row(), -C - 1], [-1, C], [row(), col()]])
        ]);
      } while (items.some(function (x, a) { return items.some(function (y, b) { return a < b && String(x) === String(y); }); }));
      var one = function (it) {
        var i = it[0], j = it[1], name = '`board[' + i + '][' + j + ']`', py = pyAt(i, j), jv = javaAt(i, j), neg = i < 0 || j < 0, why, pyWrong, jvWrong;
        var rows = 'The rows are 0 to ' + (R - 1) + ' and the columns 0 to ' + (C - 1) + '.';
        if (jv !== null) {
          why = 'Row ' + i + ', column ' + j + ': both languages read flat ' + jv + '.';
          pyWrong = [['stops', rows + ' Row ' + i + ' and column ' + j + ' are both inside the board.'], [j ? BOARD[i][j - 1] : null, 'Count the columns from 0.'], [BOARD[j] && BOARD[j][i], 'The row comes first.']];
          jvWrong = [['stops', rows + ' That holds in Java as well.'], [j ? BOARD[i][j - 1] : null, 'Count the columns from 0.']];
        } else if (py !== null) {
          var ri = (i + R) % R, cj = (j + C) % C;
          why = 'In Python a negative index counts from the end, so this is `board[' + ri + '][' + cj + ']`, flat ' + py + '. Java has no index below 0.';
          pyWrong = [['stops', 'Python counts a negative index from the end: `-1` is the last one.'],
            [pyAt(i < 0 ? i - 1 : i, j < 0 ? j - 1 : j), '`-1` is the last one itself, so `-2` is the one before it.'],
            [pyAt(i < 0 ? -i : i, j < 0 ? -j : j), 'The minus sign counts from the end of the list.']];
          jvWrong = [[py, 'That is Python. Java has no index below 0, so the program stops.']];
        } else if (!neg) {
          why = i >= R ? rows + ' `board[' + i + ']` asks for a row that is not there.' : rows + ' Column ' + j + ' is past the end of the row.';
          pyWrong = i >= R ? [[BOARD[R - 1][j], 'The rows are 0 to ' + (R - 1) + '. `board[' + R + ']` asks for one row more.'], [BOARD[0][j], 'The rows are 0 to ' + (R - 1) + '. `board[' + R + ']` asks for one row more.']]
            : [[BOARD[i][C - 1], 'Row ' + i + ' has the columns 0 to ' + (C - 1) + '. Column ' + C + ' would be one flat more.'], [BOARD[i][0], 'Row ' + i + ' has the columns 0 to ' + (C - 1) + '. Column ' + C + ' would be one flat more.']];
          jvWrong = pyWrong;
        } else {
          why = i < -R ? 'From the end, Python has the rows `-1` to `-' + R + '`. There is no row `' + i + '`. Java has no index below 0.'
            : j < -C ? 'From the end, Python has the columns `-1` to `-' + C + '`. There is no column `' + j + '`. Java has no index below 0.'
            : 'In Python `board[' + i + ']` is the last row, but column ' + j + ' is past its end. Java has no index below 0.';
          pyWrong = i < -R ? [[BOARD[R - 1][(j + C) % C], 'From the end, the rows are `-1` to `-' + R + '`.'], [BOARD[0][(j + C) % C], 'From the end, the rows are `-1` to `-' + R + '`.']]
            : j < -C ? [[BOARD[i][C - 1], 'From the end, the columns are `-1` to `-' + C + '`.'], [BOARD[i][0], 'From the end, the columns are `-1` to `-' + C + '`.']]
            : [[BOARD[R - 1][C - 1], 'The last row has the columns 0 to ' + (C - 1) + '.']];
          jvWrong = [];
        }
        return { f: [valueOrStops(name + ' in Python', py, false, pyWrong), valueOrStops(name + ' in Java', jv, true, jvWrong)], why: why };
      };
      var marks = items.map(one);
      sameWidth([].concat.apply([], marks.map(function (m) { return m.f; })));   // a wider box would say "stops"
      return {
        spec: { items: items },
        stem: [P('Can the program read each item? Write the value, or write "stops". Python counts a negative index from the end of a list, so `-1` is the last item. Java has no such rule.'), boardLines()],
        parts: [part('The value, or "stops"', marks)]
      };
    }
  });

  var RESTS = sorted(JUMP.filter(function (v, i) { return JUMP.indexOf(v) === i && v !== LAST; }));   // the places where a counter can wait for its turn
  kind('B2.2.2', {
    id: 'players', q: 9, land: 2, form: 'Zhng it', tag: 'the players', keeps: 'the board and the move', of: 60,
    make: function (r) {
      var players = r.shuffle(['red', 'blue', 'green', 'yellow']), places = r.sample(RESTS, 4), i = r.int(0, 3), who = players[i];
      var rolls = range(1, 7).filter(function (x) { return places[i] + x <= LAST; }), jumping = rolls.filter(function (x) { return JUMP[places[i] + x] !== places[i] + x; });
      var roll = jumping.length && r.bool(0.7) ? r.pick(jumping) : r.pick(rolls), asked = places[i] + roll, after = places.slice(), plain = places.slice();
      after[i] = JUMP[asked];
      plain[i] = asked;
      var j = r.int(0, 2), leaver = players[j], next = players[j + 1], left = after.slice(0, j).concat(after.slice(j + 1)), other = i === 3 ? 2 : i + 1, slip = places.slice();
      slip[other] = JUMP[places[other] + roll > LAST ? LAST : places[other] + roll];
      var index = 'The indexes start at 0: ';
      return {
        spec: { players: players, places: places, who: who, roll: roll, leaver: leaver },
        stem: [P('Four can play. The colour at an index of `players` owns the place at the same index of `places`.'), LINES(['players = ' + pyList(players), 'places = ' + pyList(places)]), jumpStrip()],
        parts: [
          part(capital(who) + ' rolls a ' + roll + '. The move is `places[i] = jump[places[i] + ' + roll + ']`', [
            [num('`i`, the index of "' + who + '"', i, [[i + 1, index + '"' + who + '" is item number ' + (i + 1) + ', at index ' + i + '.']]),
              num('the index that `jump` is asked for', asked, [
                [roll, 'The roll is added to the place of ' + who + ': ' + places[i] + ' + ' + roll + '.'],
                [JUMP[asked], 'That is the value that `jump` gives back. The index is ' + places[i] + ' + ' + roll + '.']])],
            [seq('`places` after the move', after, [
              [plain, footOrMouth(asked) + ': `jump[' + asked + ']` is ' + JUMP[asked] + '.'],
              [slip, index + '"' + who + '" is at index ' + i + ', so `places[' + i + ']` changes.']])]
          ]),
          part(capital(leaver) + ' is called home for dinner: `players.remove("' + leaver + '")`, then `places.pop(j)`', [
            [num('`j`', j, [[j + 1, index + '"' + leaver + '" is item number ' + (j + 1) + ', at index ' + j + '.']]),
              seq('`places` after the pop', left, [
                [after, 'The pop takes out one item: the place of ' + leaver + '.'],
                [after.slice(0, j + 1).concat(after.slice(j + 2)), index + 'the place of ' + leaver + ' is at index ' + j + '.']])],
            longBoxes([held('the player who is now at index ' + j, next, [
              [leaver, capital(leaver) + ' has been taken out. Every name after it moves down one index.'],
              j < 2 ? [players[j + 2], 'Every name after "' + leaver + '" moves down by one index only.'] : null]),
              num('without the `pop`, the place that "' + next + '" would read', after[j], [
                [after[j + 1], 'That is the place of ' + next + ' itself, which would stay at index ' + (j + 1) + ' of `places`. After the `remove`, "' + next + '" is at index ' + j + ' of `players`.']])])
          ], { why: 'Two lists that go together must change together. Without the `pop`, every player after ' + leaver + ' would read the place of the player before.' })
        ]
      };
    }
  });

  // wallets of six vouchers and the voucher that is spent. Python and Java must leave different lists, and the book's own wallet is left out.
  // Every wallet in order of value is here, and one in thirty of the others. A few are kept where Java takes out another voucher of the same value.
  function without(list, i) { return list.slice(0, i).concat(list.slice(i + 1)); }
  var WALLETS = (function () {
    var all = [], out = [], lucky = 0, mixed = 0;
    (function grow(head) { if (head.length === 6) { all.push(head); return; } [2, 5, 10].forEach(function (x) { grow(head.concat(x)); }); })([]);
    [5, 2].forEach(function (v) {
      all.forEach(function (w) {
        if (w.indexOf(v) < 0 || String(w) === '2,2,5,5,10,10' || sameList(without(w, w.indexOf(v)), without(w, v))) return;
        if (sameList(w, sorted(w)) || (w[v] === v ? lucky++ % 25 === 0 : mixed++ % 30 === 0)) out.push([w, v]);
      });
    });
    return out;
  })();
  kind('B2.2.2', {
    id: 'remove', q: 10, land: 3, form: 'Why like that?', tag: 'the language', keeps: 'six vouchers, one call', list: WALLETS,
    make: function (r, item) {
      var wallet = item[0], v = item[1];
      var py = without(wallet, wallet.indexOf(v)), jv = without(wallet, v), w = wallet[v];
      return {
        spec: { vouchers: wallet, value: v },
        stem: [P('CDC vouchers come in $2, $5 and $10. A wallet app keeps one household\'s vouchers in `vouchers = ' + pyList(wallet) + '`, and a $' + v + ' voucher has just been spent.')],
        parts: [
          part('In Python, after `vouchers.remove(' + v + ')`', [[
            seq('the list that is left', py, [
              [jv, 'That is what Java leaves. In Python `remove` takes a value: the first item that is ' + v + '.'],
              [wallet.filter(function (x) { return x !== v; }), '`remove` takes out one item only: the first that matches.']]),
            num('the wallet now shows, in dollars', sum(py), [[sum(wallet), 'A $' + v + ' voucher has been spent.'], [sum(jv), 'That is the sum in Java, which took out the item at index ' + v + '.']])
          ]]),
          part('In Java, where `vouchers` is an `ArrayList<Integer>`, after the same call', [[
            seq('the list that is left', jv, [
              [py, 'That is Python. In Java, `remove(' + v + ')` with an `int` takes out the item at index ' + v + '.'],
              [wallet.slice(0, v - 1).concat(wallet.slice(v)), 'Count the indexes from 0: index ' + v + ' is item number ' + (v + 1) + '.']]),
            num('the wallet now shows, in dollars', sum(jv), [[sum(py), 'That is the sum in Python. Java took out the item at index ' + v + ', a $' + w + ' voucher.'], [sum(wallet), 'One voucher has gone: the item at index ' + v + '.']])
          ]], { why: 'Java took the ' + v + ' to be an index, and took out the item at index ' + v + (w === v
            ? '. That item is a $' + v + ' voucher as well, so the sum is right this time, by luck. The list is not the one that Python leaves.'
            : ', a $' + w + ' voucher. The wallet shows $' + Math.abs(w - v) + (w > v ? ' too little.' : ' too much.')) })
        ]
      };
    }
  });

  // one digit on the front of a bus: five rows of three lamps, row after row. No 1: its shape differs from sign to sign
  var FONT = { 0: '111101101101111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
  var DIGITS = Object.keys(FONT).map(Number), LAMP_ROWS = ['top', 'second', 'middle', 'fourth', 'bottom'], LAMP_COLS = ['left', 'middle', 'right'];
  function lampRows(d) { return range(0, 5).map(function (i) { return FONT[d].slice(i * 3, i * 3 + 3).split('').map(Number); }); }
  function lampLines(d) { return lampRows(d).map(function (row, i) { return (i ? '         ' : 'lamps = [') + '[' + row.join(', ') + ']' + (i < 4 ? ',' : ']'); }); }
  function lampDiffs(a, b) { // the lamps that change from digit a to digit b
    return range(0, 15).filter(function (k) { return FONT[a].charAt(k) !== FONT[b].charAt(k); }).map(function (k) { return { r: Math.floor(k / 3), c: k % 3, to: Number(FONT[b].charAt(k)) }; });
  }
  function lookAlikes(d, say) { // digits one or two lamps away, each with the lamp that tells them apart
    return DIGITS.filter(function (n) { return n !== d && lampDiffs(d, n).length <= 2; }).map(function (n) {
      var x = lampDiffs(d, n)[0];
      return [n, (say || '') + 'In ' + (n === 8 ? 'an ' : 'a ') + n + ', the lamp at row ' + x.r + ', column ' + x.c + ' is ' + (x.to ? 'on. Here it is off.' : 'off. Here it is on.')];
    });
  }
  // from one digit to another by one lamp, or by one lamp off and one lamp on. Not the book's own 2 to 3
  var LAMP_CHANGES = [].concat.apply([], DIGITS.map(function (a) { return DIGITS.filter(function (b) {
    var d = a === b ? [] : lampDiffs(a, b);
    return (d.length === 1 || (d.length === 2 && d[0].to !== d[1].to)) && !(a === 2 && b === 3);
  }).map(function (b) { return [a, b]; }); }));
  function rc(x) { return [x.r, x.c]; }
  function rcTraps(x, more) { return [[[x.c, x.r], 'The row comes first: row ' + x.r + ', column ' + x.c + '.'], [[x.r + 1, x.c + 1], 'Count the rows and the columns from 0.']].concat(more || []); }

  kind('B2.2.2', {
    id: 'lamps', q: 11, land: 3, form: 'Translate', tag: 'the view', keeps: 'the row first, then the column', list: LAMP_CHANGES,
    make: function (r, item) {
      var a = item[0], b = item[1], d = lampDiffs(a, b), off = d.filter(function (x) { return !x.to; })[0], on = d.filter(function (x) { return x.to; })[0];
      var nr = r.int(0, 4), nc = r.int(0, 2), lit = lampRows(a)[nr][nc], article = b === 8 ? 'an ' : 'a ';
      var change = d.length === 1
        ? [seq('the lamp that changes: row, column', rc(d[0]), rcTraps(d[0])), num('its new value: 1 for on, 0 for off', d[0].to, [[1 - d[0].to, d[0].to ? 'In ' + article + b + ' this lamp is on, and 1 is on.' : 'In ' + article + b + ' this lamp is off, and 0 is off.']])]
        : [seq('the lamp that goes off: row, column', rc(off), rcTraps(off, [[rc(on), 'That lamp is off now. It is the one that comes on.']])),
          seq('the lamp that comes on: row, column', rc(on), rcTraps(on, [[rc(off), 'That lamp is on now. It is the one that goes off.']]))];
      return {
        spec: { lines: lampLines(a), to: b, lamp: [LAMP_ROWS[nr], LAMP_COLS[nc]] },
        stem: [P('The number on the front of a bus is drawn in lamps. One digit is five rows of three lamps: 1 is on and 0 is off.'), LINES(lampLines(a))],
        parts: [
          part('The digit that the lamps show', [[num('the digit', a, lookAlikes(a))]]),
          part((d.length === 1 ? 'One line turns it into ' : 'Two lines turn it into ') + article + b, [change]),
          part('The line that ' + (lit ? 'puts out' : 'lights') + ' the ' + LAMP_COLS[nc] + ' lamp of the ' + LAMP_ROWS[nr] + ' row is `lamps[r][c] = ' + (lit ? 0 : 1) + '`', [[
            seq('r, c', [nr, nc], [[[nc, nr], 'The row comes first, then the column.'], [[nr + 1, nc + 1], 'Count the rows and the columns from 0: the top row is row 0.']])]])
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'run', q: 12, land: 3, form: 'Like that also can?', tag: 'the shape', keeps: 'the lamps and what they show', of: 60,
    make: function (r) {
      var d = r.pick(DIGITS), run = FONT[d].split('').map(Number), R = r.int(1, 4), C = r.int(0, 2), at = R * 3 + C, I, q, m;
      do { I = r.int(3, 14); } while (I === at);
      q = Math.floor(I / 3);
      m = I % 3;
      var work = R + ' × 3 + ' + C, left = I + ' ÷ 3 is ' + q + ', with ' + m + ' left over.';
      return {
        spec: { line: 'run = ' + pyList(run), cell: [R, C], index: I },
        stem: [P('A technician says that the 15 lamps of a digit are wired in one run, row after row, so one list will do. The lamp at row `r` and column `c` is then `run[r * 3 + c]`.'), LINES(['run = ' + pyList(run)])],
        parts: [
          part('From two indexes to one', [[
            num('row ' + R + ', column ' + C + ' is `run[` ... `]`', at, [
              [R + C, 'The row is multiplied by 3, the number of lamps in a row: ' + work + '.'],
              [C * 3 + R, 'The row is multiplied by 3, not the column: ' + work + '.'],
              [R * 3, 'The column is added: ' + work + '.'],
              [(R + 1) * 3 + C, 'Rows are counted from 0, so ' + many(R, 'full row comes', 'full rows come') + ' before row ' + R + ': ' + work + '.']]),
            num('that lamp: 1 for on, 0 for off', run[at], [[1 - run[at], 'Count along `run` from index 0 to index ' + at + '.']])
          ]]),
          part('From one index to two', [[
            num('`run[' + I + ']`: the row', q, [[m, left + ' The whole part is the row.'], [q + 1, 'Rows are counted from 0. ' + left]]),
            num('`run[' + I + ']`: the column', m, [[q, left + ' What is left over is the column.'], [m + 1, 'Columns are counted from 0. ' + left]])
          ]]),
          part('The digit that `run` shows', [[num('the digit', d, lookAlikes(d, 'Cut `run` into five rows of three. '))]],
            { why: 'In rows of three: ' + lampRows(d).map(function (row) { return row.join(' '); }).join(' / ') + '.' })
        ]
      };
    }
  });

  kind('B2.2.2', {
    id: 'rows', q: 13, land: 3, form: 'Sabo', tag: 'the rows', keeps: 'a loop inside a loop', bug: true, of: 60,
    make: function (r) {
      var n = r.int(4, 5), first = r.int(2, 4), s = r.int(2, n - 1), l = r.int(1, s - 1), few = r.int(1, first - 1);
      var lens = range(0, n).map(function (i) { return i === l ? first + 1 : i === s ? few : i > s ? r.int(1, 5) : first; });
      var pages = lens.map(function (len) { return range(0, len).map(function () { return r.pick([4, 6, 6, 8]); }); });
      var total = sum(pages.slice(0, s).map(function (row) { return sum(row.slice(0, first)); })) + sum(pages[s]);
      var lines = ['pages = [' + pages.map(pyList).join(', ') + ']'].concat(PY.gecko);
      return {
        spec: { lines: lines },
        stem: [P('Another block of the estate has flats on ' + n + ' levels. `pages` holds the number of pages of each flat, level by level. The gecko adds them up.'), LINES(lines, null, [4])],
        parts: [
          part('Three lengths', [[
            num('`len(pages)`', n, [[sum(lens), '`len(pages)` counts the rows. The flats are inside them.'], [n - 1, 'Count the rows, which are the inner lists. There are ' + n + '.']]),
            num('`len(pages[' + l + '])`', first + 1, [[first, 'Row ' + l + ' is `' + pyList(pages[l]) + '`: one flat more than row 0.'], [n, 'That is `len(pages)`, the number of rows. `len(pages[' + l + '])` counts the flats in row ' + l + '.']]),
            num('`len(pages[' + s + '])`', few, [[first, 'Row ' + s + ' is `' + pyList(pages[s]) + '`: ' + many(few, 'flat', 'flats') + ' only.'], [pages[s][few - 1], 'That is the value of an item. `len` counts the items.']])
          ]]),
          part('One flat is skipped before the program stops', [
            [seq('the flat that is skipped: row, column', [l, first], [
              [[first, l], 'The row comes first.'],
              [[l, first + 1], 'Row ' + l + ' has the columns 0 to ' + first + '. Line 4 stops at column ' + (first - 1) + ', so column ' + first + ' is left out.']])],
            [seq('line 5 stops at: row, column', [s, few], [
              [[few, s], 'The row comes first.'],
              [[s, few - 1], '`pages[' + s + '][' + (few - 1) + ']` is there: it is ' + pages[s][few - 1] + '. The next column is not.'],
              [[s, first - 1], 'The inner loop starts each row at column 0. Which is the first column that row ' + s + ' does not have?']])]
          ]),
          part('`total` when the program stops', [[num('`total`', total, [
            [total + pages[l][first], 'The flat at row ' + l + ', column ' + first + ' is skipped, so its pages are not added.'],
            [total - sum(pages[s]), 'Row ' + s + ' is read as far as it goes, and those pages are added before the program stops.']])]],
            { why: 'Line 4 takes the length of row 0 for every row.' + (s < n - 1 ? ' The program stops in row ' + s + ', so it never reaches ' + (s === n - 2 ? 'row ' + (n - 1) : 'rows ' + (s + 1) + ' and ' + (n - 1)) + '.' : '')
              + ' `for col in range(len(pages[row])):` reads every row to its own end.' })
        ]
      };
    }
  });

  // ===== B2.2.1 Static or dynamic =====
  var POLES = Number(/\* (\d+)$/.exec(PY.poles[0])[1]);   // the row of the printed pages has six poles
  var BIRDS = ['dove', 'shama', 'white-eye', 'bulbul'];   // the four songbirds of the printed pages
  function birdsRun(n, events) { // the two records after each thing that happens, and the two lines for it as the pages print them
    var poles = range(0, n).map(function () { return null; }), tree = [], after = [], lines = [];
    events.forEach(function (e) {
      var p = e.come ? e.pole : poles.indexOf(e.go);
      if (e.come) { poles[p] = e.come; tree.push(e.come); lines.push('poles[' + p + '] = ' + QS(e.come), 'tree.append(' + QS(e.come) + ')'); }
      else { poles[p] = null; tree.splice(tree.indexOf(e.go), 1); lines.push('poles[' + p + '] = None', 'tree.remove(' + QS(e.go) + ')'); }
      after.push({ poles: poles.slice(), tree: tree.slice() });
    });
    return { after: after, lines: lines };
  }
  kind('B2.2.1', {
    id: 'record', q: 1, land: 1, form: 'Trace', tag: 'the record', keeps: 'six poles, the old tree and the ten lines', of: 60,
    make: function (r) {
      var names = r.shuffle(BIRDS), W = names[0], A = names[1], B = names[2], D = names[3];
      var at = r.sample(range(0, POLES), 3), a = at[0], b = at[1], c = at[2];
      var d = r.pick(range(0, POLES).filter(function (p) { return p !== a && p !== c; }));
      var goes = r.bool() ? A : D, stays = goes === A ? D : A, stayPole = goes === A ? d : a, wentPole = goes === A ? a : d;   // A is in front of W in `tree`, and D is behind it
      var E = r.pick(BIRDS.filter(function (x) { return x !== W && x !== stays; }));
      var e = r.pick(range(0, POLES).filter(function (p) { return p !== c && p !== stayPole; }));
      var more = [{ come: D, pole: d }, { go: goes }, { come: E, pole: e }];
      var run = birdsRun(POLES, [{ come: A, pole: a }, { come: B, pole: b }, { go: B }, { come: W, pole: c }].concat(more));
      var lines = PY.poles.slice(0, 2).concat(run.lines.slice(0, 8)), s1 = run.after[4], s2 = run.after[5], s3 = run.after[6];
      var empty = function (s) { return s.poles.filter(function (x) { return x === null; }).length; }, inTree = function (s) { return s.tree.indexOf(W); };
      var first = [POLES, empty(s1), s1.tree.length, c, inTree(s1)];
      var inPoles = 'index of the ' + W + ' in `poles`', inList = 'index of the ' + W + ' in `tree`';
      var itsPole = 'That is its index in `tree`. In `poles` the ' + W + ' is on pole ' + c + '.', itsPlace = 'That is its index in `poles`. `tree` holds the birds in the order in which they came.';
      return {
        spec: { lines: lines, bird: W, more: more, first: first },
        stem: [
          P('On another morning a ' + A + ' comes, a ' + B + ' comes, the ' + B + ' goes home, and a ' + W + ' comes. The program keeps the same two records: `poles` for a row of ' + COUNT_WORDS[POLES] + ' poles, and `tree` for the old tree.'),
          LINES(lines),
          P('After line 10, three more things happen. First a ' + D + ' comes, to pole ' + d + '. Now `len(poles)` is ' + first[0] + ', ' + many(first[1], 'pole is', 'poles are') + ' empty and `len(tree)` is ' + first[2]
            + '. The ' + W + ' is at index ' + first[3] + ' of `poles` and at index ' + first[4] + ' of `tree`.')
        ],
        parts: [
          part('Then the ' + goes + ' goes home', [[
            num('`len(poles)`', POLES, [[POLES - 1, 'The pole is emptied, not taken away. The row keeps its ' + COUNT_WORDS[POLES] + ' places.']]),
            num('empty poles', empty(s2), [[empty(s1), 'Pole ' + wentPole + ' is empty now as well: one more than before.'], [empty(s1) - 1, 'A cage has left, so one pole more is empty, not one fewer.']]),
            num('`len(tree)`', s2.tree.length, [[s1.tree.length, 'The list closes up when the ' + goes + ' leaves, so it has one place fewer.'], [POLES, '`tree` is not a row of ' + COUNT_WORDS[POLES] + '. It has a place only for each cage that is there.']]),
            num(inPoles, c, [[inTree(s2) !== c ? inTree(s2) : null, itsPole], [wentPole < c ? c - 1 : null, 'Nothing moves in `poles`. An emptied pole stays where it is, and so does the ' + W + '.']]),
            num(inList, inTree(s2), goes === A
              ? [[inTree(s1), 'The ' + A + ' was at index 0. When it leaves, every bird behind it moves one place to the front.'], [c !== inTree(s2) ? c : null, itsPlace]]
              : [[inTree(s1) - 1, 'The ' + D + ' was behind the ' + W + ' in `tree`. Only the birds behind the one that leaves move.'], [c !== inTree(s2) ? c : null, itsPlace]])
          ]]),
          part('Then a ' + E + ' comes, to pole ' + e, [[
            num('`len(poles)`', POLES, [[POLES + 1, 'The ' + E + ' takes pole ' + e + ', which was empty. No pole is added.']]),
            num('empty poles', empty(s3), [[empty(s2), 'The ' + E + ' takes pole ' + e + ', so one pole fewer is empty.'], [empty(s2) + 1, 'A cage has come, so one pole fewer is empty, not one more.']]),
            num('`len(tree)`', s3.tree.length, [[s2.tree.length, '`append` adds a place at the end, for the ' + E + '.']]),
            num(inPoles, c, [[e < c ? c + 1 : null, 'Nothing moves in `poles`. The ' + E + ' goes to pole ' + e + ', and the ' + W + ' stays on pole ' + c + '.'], [inTree(s3) !== c ? inTree(s3) : null, itsPole]]),
            num(inList, inTree(s3), [[inTree(s3) + 1, '`append` puts the ' + E + ' at the end of the list. Nothing in front of it moves.'], [c !== inTree(s3) ? c : null, itsPlace]])
          ]], { why: 'In `poles` nothing ever moves: once the ' + W + ' is on pole ' + c + ', it stays at index ' + c + '. In `tree` a bird moves to the front when a bird in front of it leaves'
            + (goes === A ? ', as the ' + W + ' did when the ' + A + ' went home.' : '. The ' + D + ' was behind the ' + W + ', so the ' + W + ' stayed at index ' + inTree(s2) + '.') })
        ]
      };
    }
  });

  var FULL_ROWS = [];   // a row of n poles that is full, and the bird in the cage that is one too many. Not six: that is the printed question
  [4, 5, 7, 8, 9, 10, 12].forEach(function (n) { BIRDS.forEach(function (bird) { FULL_ROWS.push([n, bird]); }); });
  kind('B2.2.1', {
    id: 'onemore', q: 2, land: 1, form: 'Sabo', tag: 'one cage too many', keeps: 'a full row and one cage more', bug: true, list: FULL_ROWS,
    make: function (r, item) {
      var n = item[0], bird = item[1], q = QS(bird);
      var lines = ['poles = [None] * ' + n, 'tree.append(' + q + ')', 'poles[' + n + '] = ' + q, 'poles.append(' + q + ')'];
      return {
        spec: { lines: lines },
        stem: [
          P('Another row has ' + n + ' poles: `' + lines[0] + '`. Now all ' + n + ' poles hold a cage, and `tree` holds the same ' + n + ' names. One more cage comes: a ' + bird + '.'),
          LINES(lines.slice(1, 3), 'The two lines for this cage'),
          P('Line 2 stops the program. In Java it is `' + lines[2] + ';`, and the message ends: `Index ___ out of bounds for length ___`.')
        ],
        parts: [
          part('The cage that is one too many, in the list and in the row', [[
            num('`len(tree)` after line 1', n + 1, [[n, 'The list had ' + n + ' names, and `append` adds a place for one more.']]),
            num('the last index of `poles`', n - 1, [[n, 'The indexes start at 0, so the last of ' + n + ' places has index ' + (n - 1) + '.']]),
            num('the Java message: `Index`', n, [[n + 1, 'The indexes start at 0, so place number ' + (n + 1) + ' would have index ' + n + '. Java names the index that the program asked for.'], [n - 1, 'Index ' + (n - 1) + ' is the last pole, and it is there. The program asked for index ' + n + '.']]),
            num('the Java message: `for length`', n, [[n + 1, 'The array still has ' + n + ' places. That is why index ' + n + ' is out of bounds.'], [n - 1, 'The length counts the places: ' + n + '. The last index is ' + (n - 1) + '.']])
          ]], { why: 'Python stops too: `IndexError: list assignment index out of range`.' }),
          part('The gecko changes line 2 to `' + lines[3] + '`, and Python runs it without a word', [[
            num('`len(poles)` now', n + 1, [[n, 'A Python list does not guard its size. `append` gives it one place more, and no message comes.']]),
            num('poles that the row really has', n, [[n + 1, 'The record says ' + (n + 1) + ' now, but nobody has put up a pole. The row still has ' + n + '.']])
          ]], { why: 'The message is loud: the program stops, and somebody finds out. The `append` is silent: the record now has ' + (n + 1) + ' places for a row of ' + n + '. A Java array has no `append`, so there the line does not compile.' })
        ]
      };
    }
  });

  kind('B2.2.1', {
    id: 'mornings', q: 3, land: 2, form: 'Predict', tag: 'how many cages come', keeps: 'one field and two records', of: 60,
    make: function (r) {
      var field = r.pick([20, 24, 36, 40, 50, 60]), few = r.int(2, Math.floor(field / 4)), short = r.bool() ? 0 : r.int(1, 3), over = r.int(4, 25);   // not 30 poles: that is the printed question
      var days = r.shuffle([['a wet Tuesday', few], ['a Sunday', field - short], ['a competition', field + over]]);
      var row = function (day) {
        var name = day[0], c = day[1];
        return [
          num(name + ': empty places in `poles`', Math.max(field - c, 0), c < field ? [[c, 'That is the number of cages. Of the ' + field + ' places, how many hold nothing?'], [0, 'Only ' + c + ' of the ' + field + ' places are taken. The others stand empty.']]
            : c === field ? [[field, 'Every one of the ' + field + ' places holds a cage, so none is empty.']]
              : [[field - c, 'A count of places cannot go below 0. The cages that do not fit go in the next column.'], [c - field, 'All ' + field + ' places are taken. The ' + (c - field) + ' are the cages that do not fit.']]),
          num(name + ': cages `poles` cannot take', Math.max(c - field, 0), c < field ? [[field - c, 'Those are the empty places. Every one of the ' + c + ' cages gets a place.']]
            : c === field ? [[field, 'Those are the cages that it takes. Not one is left over.']]
              : [[c, 'The first ' + field + ' cages get a place. How many are left?'], [0, 'A static record of ' + field + ' places cannot make place number ' + (field + 1) + '.']]),
          num(name + ': places in `tree`', c, c < field ? [[field, '`tree` is dynamic: it has a place only for each cage that came.']]
            : c > field ? [[field, '`tree` is not held to ' + field + '. It grows by one place for each cage.']] : [])
        ];
      };
      return {
        spec: { field: field, days: days },
        stem: [
          P('Another field has ' + field + ' poles. One program keeps the cages in `poles`, a static record of ' + field + ' places. Another keeps them in the dynamic list `tree`. Fill in the table for three mornings.'),
          TABLE(['the morning', 'cages that come'], days.map(function (day) { return [day[0], String(day[1])]; }))
        ],
        parts: [part('The table for three mornings', days.map(row),
          { why: 'The static record always has ' + field + ' places: ' + (field - few) + ' stand empty on the wet Tuesday, and ' + over + ' cages have no place at the competition. The list has as many places as cages, every time.' })]
      };
    }
  });

  kind('B2.2.1', {
    id: 'judge', q: 4, land: 2, form: 'Why like that?', tag: 'who reads the record', keeps: 'a row of numbered poles', of: 60,
    make: function (r) {
      var n = r.int(8, 12), j = r.int(1, n - 2), front = r.int(0, j - 1), back = r.int(j + 1, n - 1);
      var j2 = r.pick(range(0, n).filter(function (p) { return p !== j && p !== back; })), more = j2 < back ? 1 : 0, now = back - 1 - more;
      var one = function (k) {
        var behind = k > j;
        return [
          num('the bird that sang on pole ' + k + ' is now on pole', k, [[behind ? k - 1 : null, 'A pole does not move when another pole is emptied. The bird stays on pole ' + k + '.']]),
          num('in the list, the bird that was at index ' + k + ' is now at index', behind ? k - 1 : k, behind
            ? [[k, 'A list closes up: every bird behind the one that left moves one place to the front.'], [k + 1, 'The birds move to the front, not to the back: one index lower.']]
            : [[k > 0 ? k - 1 : null, 'Only the birds behind the one that left move. This bird was in front of it.']])
        ];
      };
      var asked = r.shuffle([front, back]);
      return {
        spec: { n: n, leave: [j, j2], asked: asked, later: back },
        stem: [P('On competition day every one of the ' + n + ' poles in a row holds a cage. The judge has a sheet with one line for each pole number, and writes a bird\'s marks on the line of its pole. Suppose the birds were also kept in a list like `tree`, in the order of the poles: the bird on pole 0 at index 0, and so on.')],
        parts: [
          part('Halfway, the owner at pole ' + j + ' takes the bird home', asked.map(one)),
          part('Then the owner at pole ' + j2 + ' goes home as well', [[
            num('the bird that sang on pole ' + back + ' is now on pole', back, [[now, 'That is its index in the list. A pole does not move, so the bird is still on pole ' + back + '.']]),
            num('in the list, that bird is now at index', now, more
              ? [[back - 1, 'A second bird in front of it has left, so it moves one more place to the front.'], [back, 'Two birds in front of it have left, so it has moved two places to the front.']]
              : [[back - 2, 'The owner at pole ' + j2 + ' was behind this bird, so it does not move this time.'], [back, 'It moved one place to the front when the first bird left, and it stays there.']])
          ], [
            num('poles in the row now', n, [[n - 2, 'An emptied pole stays in the row. Only its cage has gone.']]),
            num('birds in the list now', n - 2, [[n, 'The list closes up each time a bird leaves: it has two places fewer.'], [n - 1, 'Two owners have gone home.']])
          ]], { why: 'A pole keeps its number when a cage leaves, so every line of the sheet still fits its bird. In a list, each bird behind one that leaves moves one index to the front, and marks written by index would go to the wrong bird.' })
        ]
      };
    }
  });

  var NEXT_POLE = { 5: 'a sixth', 7: 'an eighth', 8: 'a ninth' };
  function arrayActs(n, p, q) { // what a program may want to do with a Java array of n places: the words, whether it can, and the hint for the wrong tick
    return {
      change: ['change the bird on pole ' + p, true, 'The size is fixed, not the values. `poles[' + p + '] = "shama";` is allowed.'],
      empty: ['empty pole ' + p, true, '`poles[' + p + '] = null;` changes a value. The place stays, with nothing in it.'],
      read: ['read which bird is on pole ' + p, true, 'Reading a place changes nothing. `poles[' + p + ']` is there to be read.'],
      swap: ['swap the birds on poles ' + p + ' and ' + q, true, 'A swap writes two values. No place is added or taken away.'],
      count: ['count the empty poles', true, 'Counting only reads the places. Nothing changes.'],
      fill: ['put a dove on every pole', true, 'That writes ' + n + ' values. The number of places stays ' + n + '.'],
      add: ['add ' + NEXT_POLE[n] + ' pole', false, 'The array was made with ' + n + ' places, and a Java array has no way to add one.'],
      take: ['take pole ' + p + ' away, to leave ' + COUNT_WORDS[n - 1], false, 'Emptying pole ' + p + ' leaves ' + n + ' places. The number of places cannot go down either.'],
      between: ['put a new pole between poles ' + p + ' and ' + (p + 1), false, 'A new pole would make ' + (n + 1) + ' places. The size of an array is fixed when it is made.'],
      last: ['take the last pole away', false, 'The last pole can be emptied, and it is still a place. The number of places cannot go down.']
    };
  }
  kind('B2.2.1', {
    id: 'can', q: 5, land: 2, form: 'Can or not?', tag: 'the action', keeps: 'one Java array', of: 60,
    make: function (r) {
      var n = r.pick([5, 7, 8]), yes = r.int(2, 3);   // not six places: that is the printed question
      var chosen = r.shuffle(r.sample(['change', 'empty', 'read', 'swap', 'count', 'fill'], yes).concat(r.sample(['add', 'take', 'between', 'last'], 5 - yes)));
      var acts = chosen.map(function (name) {
        var p = r.int(0, n - 2), q = r.pick(range(0, n).filter(function (x) { return x !== p; })), act = { 'do': name };
        if (/poles? \d/.test(arrayActs(n, p, q)[name][0])) act.pole = p;
        if (name === 'swap') act.other = q;
        return act;
      });
      var ticks = acts.map(function (act) {
        var known = arrayActs(n, act.pole, act.other)[act['do']];
        return pick(known[0], CAN, known[1] ? 'can' : 'cannot', [[known[1] ? 'cannot' : 'can', known[2]]]);
      });
      return {
        spec: { n: n, acts: acts },
        stem: [P('`String[] poles = new String[' + n + '];` makes a Java array of ' + COUNT_WORDS[n] + ' places, which is a static data structure. What can a program do with it?')],
        parts: [
          part('Choose for each action', [ticks], { why: 'A program can make a new, longer array and copy the birds across. That is another array: the first one still has ' + COUNT_WORDS[n] + ' places.' }),
          part('The size of the array', [[num('`poles.length` after everything that the program can do', n, [
            [n + 1, 'No place can be added. The length of an array is fixed when it is made.'],
            [n - 1, 'An emptied pole is still a place. The length of an array is fixed when it is made.']])]],
            { why: 'The values are what each place holds. The size is the number of places. In a static structure the values can change, and the size cannot.' })
        ]
      };
    }
  });

  // ===================== B2.3.1 Sequence =====================
  var JUICE = { oranges: Number(/\d+/.exec(PY.juice[0])[0]), cups: Number(/\d+/.exec(PY.juice[1])[0]), each: Number(/\d+/.exec(PY.juice[4])[0]), price: Number(/\d+/.exec(PY.juice[6])[0]) };   // the machine of the printed pages
  function juiceEdits(m) { // the four lines that hold a number, for another machine. The same words stand in the Python and in the Java
    return [['oranges = ' + JUICE.oranges, 'oranges = ' + m.o], ['cups = ' + JUICE.cups, 'cups = ' + m.c], ['oranges - ' + JUICE.each, 'oranges - ' + m.k], ['sold * ' + JUICE.price, 'sold * ' + m.p]];
  }
  function juiceMachine(r) { // another machine: never the numbers of the printed one
    var k = r.pick([3, 5, 6]), p = r.pick([3, 4, 5]), o = k * r.int(6, 12), c = r.int(8, 20);
    if (o === JUICE.oranges) o += k;
    if (c === JUICE.cups) c += 1;
    return { o: o, c: c, k: k, p: p };
  }
  function juice(m, java) { return edited(java ? JV.juice : PY.juice, juiceEdits(m)).lines; }
  function juiceCode(m) { var e = juiceEdits(m); return CODE('juice', { edits: e, java: e, mark: [] }); }
  function juiceSays(m) { return 'Another machine is filled with ' + m.o + ' oranges and ' + m.c + ' cups. It squeezes ' + m.k + ' oranges for a cup, and a cup costs $' + m.p + '.'; }
  function BOTH(py, jv, cap, mark, jmark) { // lines that the pages do not print as they stand here, in both languages. jmark: the marked lines of the Java, when they are not the same
    var b = LINES(py, cap, mark);
    b.java = { lines: jv };
    if (mark) b.java.mark = jmark || mark;
    return b;
  }
  // The eight lines in any order, as Python runs them. stops: the place of the line where Python stops, counted from 1, and name: the name that has no value there
  function juiceRun(lines) {
    var names = {}, says = [], after = [], has = function (n) { return Object.prototype.hasOwnProperty.call(names, n); };
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], m, bad = null;
      if ((m = /^(\w+) = (\d+)$/.exec(line))) names[m[1]] = Number(m[2]);
      else if ((m = /^(\w+) = (\w+) ([-+*]) (\d+)$/.exec(line))) {
        if (!has(m[2])) bad = m[2];
        else names[m[1]] = m[3] === '+' ? names[m[2]] + Number(m[4]) : m[3] === '-' ? names[m[2]] - Number(m[4]) : names[m[2]] * Number(m[4]);
      } else if ((m = /^print\((.*)\)$/.exec(line))) {
        var shown = m[1].split(', ');
        shown.forEach(function (n) { if (bad === null && !has(n)) bad = n; });
        if (bad === null) says.push(shown.map(function (n) { return names[n]; }).join(' '));
      } else throw new Error('juiceRun cannot read the line ' + line);
      if (bad !== null) return { says: says, stops: i + 1, name: bad, names: names, after: after };
      after.push({ oranges: names.oranges, cups: names.cups, sold: names.sold, takings: names.takings });
    }
    return { says: says, stops: 0, name: null, names: names, after: after };
  }
  function moveLine(lines, x, y) { // line x stands just after line y. The other lines keep their order
    var rest = lines.filter(function (line, i) { return i !== x - 1; }), at = y < x ? y : y - 1;
    return rest.slice(0, at).concat([lines[x - 1]], rest.slice(at));
  }
  function swapLines(lines, a, b) { var out = lines.slice(); out[a - 1] = lines[b - 1]; out[b - 1] = lines[a - 1]; return out; }
  var NTH = ['', 'first', 'second', 'third'];

  kind('B2.3.1', {
    id: 'cup', q: 1, land: 1, form: 'Trace', tag: 'the cup', keeps: 'the eight lines, with the numbers of another machine', of: 60,
    make: function (r) {
      var m = juiceMachine(r), n = r.pick([2, 3]), lines = juice(m), body = lines.slice(3, 8), all = lines.slice(), i;
      for (i = 2; i < n; i++) all = all.concat(body);
      var after = juiceRun(all.concat(body.slice(0, 4))).after;   // it ends with lines 4 to 7 of this cup
      var row = function (j) { var s = after[after.length - 4 + j]; return [s.oranges, s.cups, s.sold, s.takings]; };
      var g = row(0), o = g[0], c = g[1], s = g[2], t = g[3], K = m.k, price = m.p;
      var waits = 'A name keeps its value until a line changes it.';
      var four = function (at, wrong) {
        var right = row(at - 4);
        return ['oranges', 'cups', 'sold', 'takings'].map(function (name, j) { return num('after line ' + at + ': `' + name + '`', right[j], wrong[j]); });
      };
      return {
        spec: { lines: lines, cup: n, given: g },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines.'),
          juiceCode(m),
          P('The machine has sold ' + many(n - 1, 'cup', 'cups') + '. A ' + NTH[n] + ' cup is sold, so lines 4 to 8 run again. After line 4, `oranges` is ' + o + ', `cups` is ' + c + ', `sold` is ' + s + ' and `takings` is ' + t + '.')
        ],
        parts: [part('What the four names hold after each of the next three lines', [
          four(5, [
            [[o, 'Line 5 has run for this cup: it takes ' + K + ' oranges away.'], [o - 2 * K, 'Line 5 runs once for each cup: ' + o + ' ' + MINUS + ' ' + K + '.']],
            [[c - 1, 'Line 4 has already run for this cup: `cups` was ' + c + ' after it. Line 5 does not change `cups`.'], [c + 1, 'That was before this cup. Line 4 has run again.']],
            [[s + 1, 'Line 6 has not run yet for this cup. ' + waits]],
            [[t + price, 'Line 7 has not run yet for this cup. ' + waits], [0, 'The cup before left `takings` at ' + t + ', and no line sets it back.']]]),
          four(6, [
            [[o - 2 * K, 'Line 6 changes `sold` only. The oranges stay at ' + (o - K) + '.'], [o, 'Line 5 took ' + K + ' oranges away, and no line puts them back.']],
            [[c - 1, 'Line 6 changes `sold` only.']],
            [[s, 'Line 6 adds 1 to `sold`: this is the ' + NTH[n] + ' cup.'], [s + 2, 'Line 6 adds 1, once for each cup.']],
            [[t + price, 'Line 7 has not run yet for this cup. For one line, the takings are behind.']]]),
          four(7, [
            [[o - 2 * K, 'Line 7 changes `takings` only.']],
            [[c - 1, 'Line 7 changes `takings` only.']],
            [[s + 2, 'Line 7 reads `sold`. It does not change it.'], [s, 'Line 6 made `sold` ' + (s + 1) + ', and line 7 only reads it.']],
            [[t, 'Line 7 runs again now: `sold * ' + price + '`, with `sold` at ' + (s + 1) + '.'], [t + (s + 1) * price, 'Line 7 does not add to the old takings. It works out `sold * ' + price + '` afresh.']]])
        ], { why: 'Each line changes one name. The other three keep their values.' })]
      };
    }
  });

  kind('B2.3.1', {
    id: 'swapped', q: 2, land: 1, form: 'Sabo', bug: true, tag: 'two lines change places', keeps: 'the eight lines, with the numbers of another machine', of: 60,
    make: function (r) {
      var m = juiceMachine(r), price = m.p, n = r.int(4, Math.min(m.o / m.k, m.c, 9)), i;
      var cups = function (lines) { var all = lines.slice(); for (i = 1; i < n; i++) all = all.concat(lines.slice(3, 8)); return juiceRun(all); };
      var py = swapLines(juice(m), 6, 7), jv = swapLines(juice(m, true), 6, 7);
      var says = cups(py).says.map(function (line) { return Number(line.split(' ')[2]); });   // the third number on the screen, cup by cup
      var box = cups(juice(m)).names.takings;   // what the customers paid: the program in its right order counts it
      var early = 'The takings are worked out before the cup is counted';
      return {
        spec: { lines: py, cups: n },
        stem: [
          P(juiceSays(m) + ' The gecko makes lines 6 and 7 of its program change places. The program still runs.'),
          BOTH(py, jv, null, [6, 7]),
          P('For each cup after the first, lines 4 to 8 run again.')
        ],
        parts: [
          part('The third number that line 8 shows', [[
            num('after the first cup', says[0], [[price, early + ': `sold` is still 0.'], [1, 'The third number is `takings`. It is `sold * ' + price + '`, worked out while `sold` was still 0.']]),
            num('after the second cup', says[1], [[2 * price, early + ': `sold` is still 1.'], [0, 'By the second cup, `sold` is 1 when the takings are worked out. The first cup was counted after its takings.']])
          ]], { why: early + '.' }),
          part('After ' + n + ' cups', [[
            num('the screen says, in dollars', says[n - 1], [[box, 'That is what the cash box holds. The takings are worked out before cup ' + n + ' is counted.'],
              [n - 1, 'When the takings are worked out for cup ' + n + ', `sold` is ' + (n - 1) + '. Each cup is $' + price + '.'], [n, 'Each cup is $' + price + ', and the takings are worked out before cup ' + n + ' is counted.']]),
            num('the cash box holds, in dollars', box, [[says[n - 1], 'Each of the ' + n + ' customers paid $' + price + '. The cash box does not depend on the program.'], [n, 'Each cup costs $' + price + '.']])
          ]], { why: (n - 1) + ' × ' + price + ' = ' + says[n - 1] + ' on the screen, and ' + n + ' × ' + price + ' = ' + box + ' in the box. The screen is always one cup behind.' })
        ]
      };
    }
  });

  var STOPS_NAME = ['stops', 'stop', 'it stops', 'error', 'NameError'];
  function screenOrStops(l, run, wrong) { // three numbers on the screen, typed with spaces or with commas, or the word "stops"
    var shown = run.stops ? 'stops' : run.says[0], both = function (t) { return [loose(t), loose(t.replace(/ /g, ','))]; }, t = [];
    (wrong || []).forEach(function (w) { if (w) both(w[0]).forEach(function (form) { t.push([form, w[1]]); }); });
    var f = text(l, run.stops ? STOPS_NAME.map(loose) : both(shown), t, shown);
    f.w = 'wide';
    return f;
  }
  kind('B2.3.1', {
    id: 'moved', q: 3, land: 2, form: 'Predict', tag: 'where line 7 goes', keeps: 'the other seven lines, in order', of: 60,
    make: function (r) {
      var m = juiceMachine(r), lines = juice(m), was = juiceRun(lines).says[0], places, runs, stops;
      do {   // three places, of which one or two stop the program
        places = r.sample([1, 2, 3, 4, 5, 8], 3);
        runs = places.map(function (y) { return juiceRun(moveLine(lines, 7, y)); });
        stops = runs.filter(function (run) { return run.stops; }).length;
      } while (stops === 0 || stops === 3);
      var zero = was.replace(/ \d+$/, ' 0'), start = m.o + ' ' + m.c + ' 0';
      var early = 'The line that moved works out `sold * ' + m.p + '` while `sold` is still 0.';
      var runsOn = 'Every name in the line that moved has a value by then: line 3 gave `sold` the value 0. The program runs to its end.';
      var noValue = 'The line that moved uses `sold`, and the line `sold = 0` has not run yet. `sold` has no value, so the program cannot go on.';
      return {
        spec: { lines: lines, places: places },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines, and for the first cup line 8 shows `' + was + '`.'),
          juiceCode(m),
          P('Line 7 moves to a new place. The other seven lines keep their order. In Python, what does the screen show for the first cup? Type the three numbers, or the word stops if the program stops before it shows them.')
        ],
        parts: [part('What the screen shows for the first cup', places.map(function (y, i) {
          var run = runs[i];
          if (y === 8) return [screenOrStops('line 7 stands at the end, after line 8', run, [[was, 'Line 8 shows `takings`, and the line that sets it has not run yet. `takings` has no value, so the program cannot go on.'],
            [zero, 'Before its line runs, `takings` is not 0. It has no value at all, so line 8 cannot show it.']])];
          return [screenOrStops('line 7 stands just after line ' + y, run, run.stops ? [[zero, noValue], [was, noValue]]
            : [[was, early], ['stops', runsOn], ['stop', runsOn], y === 3 ? [start, 'Line 7 has moved, but lines 4 and 5 still run before line 8 shows the numbers.'] : null])];
        }), { why: 'Just after line 3, 4 or 5, the line works out the takings before the cup is counted: `sold` is still 0. Just after line 1 or 2, it uses `sold` before `sold` has a value. At the end, it comes too late for line 8. Where a name has no value, Python stops with a `NameError`, and Java refuses to compile.' })]
      };
    }
  });

  var JUICE_DOES = ['sets `oranges`', 'sets `cups`', 'sets `sold`', 'changes `cups`', 'changes `oranges`', 'changes `sold`', 'works out `takings`', 'shows three names'];
  kind('B2.3.1', {
    id: 'pairs', q: 4, land: 2, form: 'Can or not?', tag: 'which two lines change places', keeps: 'the first cup', of: 60,
    make: function (r) {
      var m = juiceMachine(r), lines = juice(m), was = juiceRun(lines).says[0], can = [], silent = [], stops = [], a, b;
      for (a = 1; a <= 8; a++) for (b = a + 1; b <= 8; b++) {
        var run = juiceRun(swapLines(lines, a, b));
        (run.stops ? stops : run.says[0] === was ? can : silent).push({ a: a, b: b, run: run });
      }
      var chosen = r.shuffle(r.sample(can, 3).concat(r.sample(silent, 1), r.sample(stops, 2)));
      var blank = function (x) {
        var label = 'lines ' + x.a + ' and ' + x.b;
        if (x.run.stops) return pick(label, CAN, 'cannot', [['can', 'The line `' + swapLines(lines, x.a, x.b)[x.run.stops - 1] + '` would run before any line has given `' + x.run.name + '` a value.']]);
        if (x.run.says[0] !== was) return pick(label, CAN, 'cannot', [['can', 'The takings would be worked out before the cup is counted. Line 8 would show `' + x.run.says[0] + '`.']]);
        return pick(label, CAN, 'can', [['cannot', 'Line ' + x.a + ' ' + JUICE_DOES[x.a - 1] + ' and line ' + x.b + ' ' + JUICE_DOES[x.b - 1] + '. Neither line reads what the other changes.']]);
      };
      return {
        spec: { lines: lines, pairs: chosen.map(function (x) { return [x.a, x.b]; }) },
        stem: [
          P(juiceSays(m) + ' Its program has the same eight lines, and for the first cup line 8 shows `' + was + '`.'),
          juiceCode(m),
          P('Two lines change places, and nothing else changes. Can line 8 still show `' + was + '` for the first cup?')
        ],
        parts: [part('Choose for each pair of lines', [chosen.slice(0, 3).map(blank), chosen.slice(3).map(blank)],
          { why: 'Two lines can change places when neither reads a name that the other changes. Where a line reads a name before any line has given it a value, Python stops with a `NameError` and Java refuses to compile.' })]
      };
    }
  });

  var EARLY = [[4, 1], [6, 1], [6, 2], [7, 1], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [7, 3], [7, 4], [7, 5]];   // line x stands just after line y. Not [7, 2]: that is the printed question
  var WHO = ['Python', 'Java', 'neither'];
  kind('B2.3.1', {
    id: 'early', q: 5, land: 2, form: 'Compare', tag: 'the language', keeps: 'the eight lines of the page, with one line in another place', list: EARLY,
    make: function (r, item) {
      var x = item[0], y = item[1], py = moveLine(PY.juice, x, y), jv = moveLine(JV.juice, x, y), run = juiceRun(py), was = juiceRun(PY.juice).says[0];
      if (run.stops ? run.stops !== y + 1 : run.says[0] === was) throw new Error('early: line ' + x + ' after line ' + y + ' is not a fault at the line that moved');
      var looks = 'Java checks the whole program before it runs any of it. It finds a name that is used before it has a value, and refuses to start.';
      var allRun = 'Every name has a value by the time its line runs, so nothing stops this program.';
      var below = 'Python stops at the fault. The lines below it never run.';
      return {
        spec: { lines: py, moved: [x, y] },
        stem: [
          P('In the program of the page, line ' + x + ' now stands just after line ' + y + '. The other seven lines keep their order. As printed, the program shows `' + was + '` for the first cup.'),
          BOTH(py, jv, null, [y + 1]),
          P('Python checks a line when it reaches it. Java checks every line before it runs the first.')
        ],
        parts: [part('What each language does with this program', [
          [num('lines that Python runs to their end', run.stops ? y : py.length, run.stops
            ? [[y + 1, 'The line that moved is line ' + (y + 1) + ' now. Python stops at it, so that line does not finish.'], [0, 'Python does not look ahead. It runs each line when it reaches it, and the fault is not in line 1.'], [8, below], [7, below]]
            : [[y, allRun], [y + 1, allRun], [0, allRun]]),
           num('lines that Java runs', run.stops ? 0 : jv.length, run.stops ? [[y, looks], [y + 1, looks], [8, 'Java refuses the program, so not one line runs.']]
            : [[0, 'Java checks that every name is declared before it is used, and here each one is. The program compiles and runs.']])],
          [pick('the language that finds the mistake before a customer can meet it', WHO, run.stops ? 'Java' : 'neither', run.stops
            ? [['Python', 'Python meets the fault only when a run reaches that line. Java meets it before any run.'], ['neither', 'Java refuses to compile this program, so no customer ever sees it run.']]
            : [['Java', 'Java compiles this program: every name is declared before it is used. It cannot know what the takings were meant to count.'], ['Python', 'Python runs all eight lines without a word.']])]
        ], { why: run.stops
          ? 'The line that moved uses `' + run.name + '` before any line has given it a value. Python stops there with a `NameError`, after ' + many(y, 'line', 'lines') + '. Java\'s check comes before the program is ever run, so no customer can meet this fault.'
          : 'Both languages run all eight lines and show `' + run.says[0] + '`: the takings are worked out before the cup is counted. Neither language can know what the numbers mean. Only a test finds this mistake.' })]
      };
    }
  });

  var TABLE_DISHES = ['tofu', 'duck', 'soup', 'fried rice', 'crab', 'steamed egg', 'yam ring', 'spinach'];   // none of the three dishes of the printed question
  var SEAT = { front: 'in front of you', left: 'on your left', right: 'on your right' }, SEAT_TO = { front: 'to the front', left: 'to your left', right: 'to your right' };
  var TURNS = [{ front: 'left', left: 'right', right: 'front' }, { front: 'right', left: 'front', right: 'left' }];   // where each place gets its dish from. The first is the printed turn
  kind('B2.3.1', {
    id: 'turn', q: 6, land: 3, form: 'Translate', tag: 'the language', keeps: 'three values that move round', of: 60,
    make: function (r) {
      var d = r.sample(TABLE_DISHES, 3), dish = { front: d[0], left: d[1], right: d[2] }, way = r.int(0, 1), from = TURNS[way];
      var S = r.pick(['front', 'left', 'right']), B = from[S], C = from[B];   // S is saved in `keep`. Then S gets B, B gets C, and C gets `keep`
      var NAMES = ['front', 'left', 'right', 'keep'], to = {};
      NAMES.slice(0, 3).forEach(function (n) { to[from[n]] = n; });   // where the dish of each place goes
      var py = ['front, left, right = ' + QS(dish.front) + ', ' + QS(dish.left) + ', ' + QS(dish.right), 'front, left, right = ' + from.front + ', ' + from.left + ', ' + from.right];
      var java = ['String keep = ' + S + ';', S + ' = ___;', B + ' = ___;', C + ' = ___;'], last = C + ' = ' + S + ';';
      var moves = 'In the Python line, `';
      return {
        spec: { py: py, java: java, last: last },
        stem: [
          P('Three dishes stand on the turntable of a round table: the ' + dish.front + ' in front of you, the ' + dish.left + ' on your left and the ' + dish.right + ' on your right. The turntable turns one place' + (way ? ', the other way from the turn in the book' : '')
            + '. Now the ' + dish[from.front] + ' is in front of you, and the ' + dish.front + ' is ' + SEAT[to.front] + '. Python moves all three in one line.'),
          LINES(py, 'Python'),
          P('Java moves one value at a time, so one dish is kept aside first.'),
          { t: 'code', lang: 'java', lines: java, cap: 'Java, with three gaps' }
        ],
        parts: [
          part('The three gaps', [[
            pick('`' + S + ' =`', NAMES, B, [['keep', 'That changes nothing: `keep` holds the same dish as `' + S + '` here.'], [S, 'That changes nothing.'], [C, 'The dish that moves ' + SEAT_TO[S] + ' was ' + SEAT[B] + '.']]),
            pick('`' + B + ' =`', NAMES, C, [[S, 'By this line, `' + S + '` no longer holds the ' + dish[S] + ': the line above wrote the ' + dish[B] + ' over it.'], ['keep', 'The ' + dish[S] + ' in `keep` goes ' + SEAT_TO[C] + '. The dish that moves ' + SEAT_TO[B] + ' was ' + SEAT[C] + '.'], [B, 'That changes nothing.']])
          ], [
            pick('`' + C + ' =`', NAMES, 'keep', [[S, 'By this line, `' + S + '` holds the ' + dish[B] + '. The ' + dish[S] + ' is only in `keep`.'], [B, 'By this line, `' + B + '` holds the ' + dish[C] + '. The ' + dish[S] + ' must go ' + SEAT_TO[C] + '.'], [C, 'That changes nothing.']])
          ]], { why: 'Each line writes over one name. `keep` saves the ' + dish[S] + ' before the second line writes the ' + dish[B] + ' over it.' }),
          part('Leave out the first line, and end with `' + last + '`', [[
            pick('the dish that is lost', d, dish[S], [[dish[B], 'The ' + dish[B] + ' ends in two places. Which dish is in none?'], [dish[C], 'The ' + dish[C] + ' is copied before anything is written over it.']]),
            pick('the dish that is in two places', d, dish[B], [[dish[S], 'The ' + dish[S] + ' is gone: the first line that ran wrote the ' + dish[B] + ' over it.'], [dish[C], 'The ' + dish[C] + ' is in one place only, after its copy was made.']])
          ]], { why: 'The only copy of the ' + dish[S] + ' was in `' + S + '`, and the first line that ran wrote the ' + dish[B] + ' over it. The last line then copies the ' + dish[B] + ' again.' })
        ]
      };
    }
  });

  var JUICE_COUNTS = [];   // [oranges a cup, oranges, the fault]: the oranges never make a whole number of cups. The two faults take turns
  [3, 5, 6, 7].forEach(function (k) { range(4, 10).forEach(function (cups) { range(1, k).forEach(function (over) { if ((cups + over) % 2) JUICE_COUNTS.push([k, k * cups + over, JUICE_COUNTS.length % 2 === 0]); }); }); });
  kind('B2.3.1', {
    id: 'count', q: 7, p: 'a', land: 3, form: 'Gostan', tag: 'the fault', keeps: 'the five lines of the count, with other numbers', list: JUICE_COUNTS,
    make: function (r, item) {
      var k = item[0], n = item[1], never = item[2], c = PY.juice_count;
      var lines = [c[0].replace(/\d+/, n), c[1], c[2].replace(/\d+/, k), c[3], c[4].replace(/\d+/, k)];
      var shown = never ? lines : [lines[0], lines[1], lines[2], '    ' + lines[4], lines[3].trim()];   // as the page prints it, or with the two last lines the other way round
      var JOBS = ['the line that fills the machine', 'the line that starts the count', 'the line that counts a cup', 'the line that takes the oranges'];   // lines 1, 2, 4 and 5 of the page
      var wrong = JOBS[never ? 3 : 2], kept = JOBS[never ? 2 : 3], sold = 0, left = n;
      while (left >= k) { sold = sold + 1; left = left - k; }   // the mended count
      return {
        spec: { lines: shown, fault: never ? 'never' : 'one' },
        stem: [
          P('A technician adds five lines, to count the cups that ' + n + ' oranges make at ' + k + ' oranges a cup. ' + (never ? 'The count passes 1,000,000 and goes on.' : 'The program ends, and `sold` is 1.')),
          LINES(shown, 'Python'),
          P('Line 3 repeats the lines set in under it, for as long as its test is true. One line is in the wrong place: it belongs inside the loop.')
        ],
        parts: [part('Work back from the fault', [
          [pick('the line in the wrong place', JOBS, wrong, [[kept, never ? 'That line counts a cup on every round, as it should. Which line never gets its turn?' : 'That line takes the oranges on every round, as it should. Which line runs only once, after the loop?'],
            [JOBS[0], 'Line 1 fills the machine once, as it should. Which line should run on every round, and does not?'], [JOBS[1], 'Line 2 starts the count once, as it should. Which line should run on every round, and does not?']])],
          [num('with that line set in under line 3, `sold` ends at', sold, [[n, 'Each cup takes ' + k + ' oranges.'], [sold + 1, 'After ' + sold + ' rounds, `oranges` is ' + left + '. That is too few for a cup, so the test of line 3 is false.'],
            [sold - 1, 'After ' + (sold - 1) + ' rounds, `oranges` is ' + (left + k) + '. The test of line 3 is still true, so the loop goes round once more.']]),
           num('and `oranges` ends at', left, [[0, n + ' is not a multiple of ' + k + '. The loop stops when fewer than ' + k + ' oranges are left.'], [left + k, 'With ' + (left + k) + ' oranges, the test of line 3 is still true. The loop goes round once more.']])]
        ], { why: never
          ? 'As it stands, the last line can run only after the loop ends, and the loop never ends: `oranges` stays at ' + n + '. Inside the loop, ' + sold + ' rounds take ' + (sold * k) + ' oranges and leave ' + left + '.'
          : 'As it stands, the loop takes the oranges and counts nothing. The last line then runs once, so `sold` is 1. Inside the loop, it counts ' + sold + ' rounds, and ' + left + ' ' + (left === 1 ? 'orange is' : 'oranges are') + ' left.' })]
      };
    }
  });

  // ===================== B2.3.2 Selection =====================
  var GRADES = ['A', 'B', 'C', 'D', 'E', 'none'];
  function holds(op, value, n) { return op === '>' ? value > n : op === '>=' ? value >= n : op === '<' ? value < n : value <= n; }
  function chainOf(lines) { // a chain of if and elif: its tests in order, each with the grade of its branch, and the grade of the else
    var chain = [], other = null;
    lines.forEach(function (line, i) {
      var m = /^(?:if|elif) (\w+ (>=?|<=?) ([\d.]+)):$/.exec(line);
      if (m) chain.push({ test: m[1], op: m[2], n: m[3], grade: /"(\w+)"/.exec(lines[i + 1])[1] });
      if (line === 'else:') other = /"(\w+)"/.exec(lines[i + 1])[1];
    });
    return { chain: chain, other: other };
  }
  function chainWalk(c, value) { // the first true test: how many tests are asked, which one is true (-1: none of them) and the grade
    for (var i = 0; i < c.chain.length; i++) if (holds(c.chain[i].op, Number(value), Number(c.chain[i].n))) return { asked: i + 1, at: i, grade: c.chain[i].grade };
    return { asked: c.chain.length, at: -1, grade: c.other };
  }
  function chainLines(c, first, last) { // a chain as lines of Python, after its first line and before its last
    var lines = [first];
    c.chain.forEach(function (g, i) { lines.push((i ? 'elif ' : 'if ') + g.test + ':', '    grade = ' + QS(g.grade)); });
    return lines.concat(['else:', '    grade = ' + QS(c.other), last]);
  }
  function chainJava(c, first, last) {
    var lines = [first, 'String grade;'];
    c.chain.forEach(function (g, i) { lines.push((i ? '} else if (' : 'if (') + g.test + ') {', '    grade = ' + QS(g.grade) + ';'); });
    return lines.concat(['} else {', '    grade = ' + QS(c.other) + ';', '}', last]);
  }
  var SITUPS = chainOf(PY.situps);   // the five tests of the printed pages
  if (!sameList(chainLines(SITUPS, PY.situps[0], PY.situps[13]), PY.situps) || !sameList(chainJava(SITUPS, JV.situps[0], JV.situps[15]), JV.situps)) throw new Error('the chain of sit-ups is not read as the page prints it');
  function notThatGrade(c, value, wrong) { // why a chain does not give this grade for this value
    var g = c.chain.filter(function (x) { return x.grade === wrong; })[0];
    if (!g) return 'A test of the chain is true for ' + value + ', so the `else` does not run.';
    return holds(g.op, Number(value), Number(g.n)) ? '`' + g.test + '` is true for ' + value + ', but a test above it is true first.' : '`' + g.test + '` is false for ' + value + '.';
  }
  function gradePick(label, c, value) {
    var right = chainWalk(c, value).grade;
    return pick(label, GRADES, right, GRADES.filter(function (g) { return g !== right; }).map(function (g) { return [g, notThatGrade(c, value, g)]; }));
  }
  var SITUP_BANDS = [[44, 46, 47, 48], [40, 41], [37, 39], [34, 35], [32, 33], [25, 26, 27, 28, 29]];   // counts for each grade from A to none, without the six counts that the pages use

  kind('B2.3.2', {
    id: 'tests', q: 1, land: 1, form: 'Trace', tag: 'the count', keeps: 'the chain of five tests', of: 60,
    make: function (r) {
      var counts = r.shuffle(r.sample(range(0, 6), 4).map(function (b) { return r.pick(SITUP_BANDS[b]); }));
      var TESTS = SITUPS.chain.map(function (g) { return g.test; }).concat(['none']);
      var row = function (n) {
        var w = chainWalk(SITUPS, n), right = TESTS[w.at < 0 ? 5 : w.at];
        return [
          num(n + ' sit-ups: tests asked', w.asked, [[w.asked - 1, w.at < 0 ? 'The fifth test is asked too. It is false, and then the `else` runs.' : 'The test that turns out true is asked too.'],
            w.asked < 5 ? [5, 'The chain stops at the first true test. The tests below it are not asked.'] : [6, 'The `else` has no test. The chain has five tests.']]),
          pick(n + ' sit-ups: the first true test', TESTS, right, TESTS.filter(function (t) { return t !== right; }).map(function (t) {
            var g = SITUPS.chain.filter(function (x) { return x.test === t; })[0];
            return [t, !g ? 'One of the five tests is true for ' + n + '. Follow the chain from the top.' : holds(g.op, n, Number(g.n)) ? '`' + t + '` is true for ' + n + ', but a test above it is true first.' : '`' + t + '` is false for ' + n + '.'];
          })),
          gradePick(n + ' sit-ups: the grade', SITUPS, n)
        ];
      };
      return {
        spec: { counts: counts },
        stem: [P('Four more boys take the sit-up test. For each count, put the count in line 1 and follow the program from its first test.'), CODE('situps')],
        parts: [part('The four counts. Choose "none" where no test is true', counts.map(row),   // a mark for each count, so that each count stands in a row of its own
          { why: 'The chain asks its tests from the top and stops at the first true one. The grade comes from the branch under that test, or from the `else` when all five tests are false.' })]
      };
    }
  });

  // other ways to write the first test, each with what it says about a count. The first five say the same as `situps > 42` for every whole number
  var FIRST_TESTS = [
    ['situps >= 43', function (s) { return s >= 43; }], ['43 <= situps', function (s) { return 43 <= s; }], ['42 < situps', function (s) { return 42 < s; }],
    ['not situps <= 42', function (s) { return !(s <= 42); }], ['not situps < 43', function (s) { return !(s < 43); }],
    ['situps >= 42', function (s) { return s >= 42; }], ['situps > 43', function (s) { return s > 43; }], ['situps > 41', function (s) { return s > 41; }],
    ['situps >= 44', function (s) { return s >= 44; }], ['42 <= situps', function (s) { return 42 <= s; }], ['43 < situps', function (s) { return 43 < s; }]
  ];
  var FIRST_COUNTS = ['no count', '41', '42', '43', '44'], FIRST_PRINTED = ['situps > 43', 'situps >= 42', 'situps >= 43'];
  kind('B2.3.2', {
    id: 'first', q: 2, land: 1, form: 'Compare', tag: 'the first test', keeps: 'the table: A is more than 42', of: 60,
    make: function (r) {
      var first = SITUPS.chain[0], cut = Number(first.n);
      var differs = function (t) { return range(20, 61).filter(function (n) { return t[1](n) !== holds(first.op, n, cut); }); };   // the counts that get another grade
      var same = FIRST_TESTS.filter(function (t) { return !differs(t).length; }), other = FIRST_TESTS.filter(function (t) { return differs(t).length; }), chosen, two;
      do {
        two = r.bool();
        chosen = r.shuffle(r.sample(same, two ? 2 : 1).concat(r.sample(other, two ? 1 : 2)));
      } while (sameList(chosen.map(function (t) { return t[0]; }).sort(), FIRST_PRINTED));
      var row = function (t) {
        var d = differs(t), right = d.length ? String(d[0]) : 'no count';
        if (d.length > 1 || FIRST_COUNTS.indexOf(right) < 0) throw new Error('first: the test ' + t[0] + ' differs for ' + d.join(', '));
        return [
          pick('`' + t[0] + '`: the grades', ['same grades', 'not the same'], d.length ? 'not the same' : 'same grades',
            [d.length ? ['same grades', 'Try both tests on ' + cut + ' and on ' + (cut + 1) + '.'] : ['not the same', 'Sit-ups are whole numbers. Try both tests on ' + cut + ' and on ' + (cut + 1) + '.']]),
          pick('`' + t[0] + '`: the count that gets another grade', FIRST_COUNTS, right, FIRST_COUNTS.filter(function (c) { return c !== right; }).map(function (c) {
            return [c, c === 'no count' ? 'Try both tests on ' + cut + ' and on ' + (cut + 1) + '.' : 'Both tests are ' + (Number(c) > cut ? 'true' : 'false') + ' for ' + c + '.'];
          }))
        ];
      };
      return {
        spec: { tests: chosen.map(function (t) { return t[0]; }) },
        stem: [
          P('Grade A is for more than ' + cut + ' sit-ups, and a count is a whole number. The Python program of the page tests `' + first.test + '` first. Three pupils write this first test in other ways. The rest of the chain stays as printed.'),
          CODE('situps', { fold: true })
        ],
        parts: [part('Does each test give every boy the same grade as `' + first.test + '`?', chosen.map(row),
          { why: 'For whole numbers, "more than ' + cut + '" and "' + (cut + 1) + ' or more" are the same test. A test that moves the cut by one changes the grade of one count.' })]
      };
    }
  });

  kind('B2.3.2', {
    id: 'ifs', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'one word', keeps: 'the tests and their order', of: 60,
    make: function (r) {
      var gecko = PY.situps.map(function (line) { return line.replace(/^elif /, 'if '); }), mark = [], last = SITUPS.chain.length - 1;
      gecko.forEach(function (line, i) { if (line !== PY.situps[i]) mark.push(i + 1); });
      // each `if` stands alone now: every test is asked, and a true one writes over the grade. The `else` belongs to the last `if`
      var geckoGrade = function (n) { var g = null; SITUPS.chain.forEach(function (x, i) { if (holds(x.op, n, Number(x.n))) g = x.grade; else if (i === last) g = SITUPS.other; }); return g; };
      var pool = range(25, 49).filter(function (n) { return [45, 38, 30].indexOf(n) < 0; }), counts;
      do { counts = r.sample(pool, 3); } while (!counts.some(function (n) { return chainWalk(SITUPS, n).grade !== geckoGrade(n); }));
      var x = counts.filter(function (n) { return chainWalk(SITUPS, n).grade !== geckoGrade(n); })[0], asked = chainWalk(SITUPS, x).asked, lowest = SITUPS.chain[last];
      var blank = function (n) {
        var right = geckoGrade(n), book = chainWalk(SITUPS, n).grade;
        return [pick(n + ' sit-ups', GRADES, right, [book !== right ? [book, 'That is the grade from the printed chain. Here every `if` is asked, and each true one writes over `grade`.'] : null,
          right === SITUPS.other ? [lowest.grade, '`' + lowest.test + '` is false for ' + n + ', so the `else` of the last `if` runs.'] : [SITUPS.other, 'The last `if` is true for ' + n + ', so its `else` does not run.']])];
      };
      return {
        spec: { lines: gecko, counts: counts, asked: x },
        stem: [
          P('The gecko changes every `elif` of the program to `if`, in four places. In Java it takes out each `else` that stands before an `if`. The last `else` stays where it is. The program still runs.'),
          LINES(gecko, 'Python, after the gecko', mark)
        ],
        parts: [
          part('The grade that the gecko\'s program prints', counts.map(blank), { why: 'Every `if` is asked now, so the last true test decides the grade. That is `' + lowest.test + '` for every boy with ' + lowest.n + ' sit-ups or more.' }),
          part('For a count of ' + x, [[
            num('tests that the printed program asks', asked, [[SITUPS.chain.length, 'The printed chain stops at the first true test.'], [asked - 1, 'The test that turns out true is asked too.']]),
            num('tests that the gecko\'s program asks', SITUPS.chain.length, [[asked, 'Each `if` stands alone now, so all five are asked.'], [1, 'Each `if` stands alone now, so all five are asked.']])
          ]], { why: 'An `elif` is asked only when every test above it was false. An `if` is always asked.' })
        ]
      };
    }
  });

  var TURNED = [];   // [the upper of two neighbouring tests that change places, a count for it, a count for the lower one, a count from elsewhere]. Not 2: that is the printed question
  [0, 1, 3].forEach(function (i) {
    SITUP_BANDS[i].slice(0, 2).forEach(function (u) { SITUP_BANDS[i + 1].slice(0, 2).forEach(function (l) { [SITUP_BANDS[(i + 3) % 6][0], SITUP_BANDS[(i + 4) % 6][1]].forEach(function (e) { TURNED.push([i, u, l, e]); }); }); });
  });
  kind('B2.3.2', {
    id: 'order', q: 4, land: 2, form: 'Predict', tag: 'the order', keeps: 'every test and every branch', list: TURNED,
    make: function (r, item) {
      var i = item[0], chain = SITUPS.chain.slice(), upper = chain[i], lower = chain[i + 1];
      chain[i] = lower; chain[i + 1] = upper;
      var c = { chain: chain, other: SITUPS.other }, counts = r.shuffle(item.slice(1)), reach = {};
      range(0, 61).forEach(function (n) { var g = chainWalk(c, n).grade; if (!(g in reach) || Math.abs(n - 36) < Math.abs(reach[g] - 36)) reach[g] = n; });   // for each grade, a count near the middle of the table that gets it
      var never = GRADES.filter(function (g) { return !(g in reach); });
      if (never.length !== 1 || never[0] !== upper.grade) throw new Error('order: the grades that no count gets are ' + never.join(', '));
      return {
        spec: { lines: chainLines(c, PY.situps[0], PY.situps[13]), counts: counts },
        stem: [
          P('Two tests of the chain change places, each with its branch. Nothing else changes.'),
          BOTH(chainLines(c, PY.situps[0], PY.situps[13]), chainJava(c, JV.situps[0], JV.situps[15]), null, range(2 + 2 * i, 6 + 2 * i), range(3 + 2 * i, 7 + 2 * i))
        ],
        parts: [
          part('The grade that this program prints', counts.map(function (n) { return [gradePick(n + ' sit-ups', c, n)]; })),
          part('Over all the counts', [[pick('the grade that no boy can get from this program', GRADES, upper.grade,
            GRADES.filter(function (g) { return g !== upper.grade; }).map(function (g) { return [g, 'A count of ' + reach[g] + ' gets ' + (g === 'none' ? 'no grade' : 'grade ' + g) + ' from this program.']; }))]],
            { why: '`' + lower.test + '` now stands above `' + upper.test + '`. Every count that passes the second test passes the first as well, so the first one catches it. No count reaches grade ' + upper.grade + '.' })
        ]
      };
    }
  });

  var STATION_AGE = Number(/age >= (\d+)/.exec(PY.station[2])[1]);   // boys of this age and above do pull-ups
  var PUPILS_PRINTED = ['boy 14', 'boy 15', 'boy 17', 'girl 14', 'girl 16'];
  function pupilSays(p) { return 'a ' + p[0] + ' of ' + p[1]; }
  kind('B2.3.2', {
    id: 'pupil', q: 6, land: 2, form: 'Can or not?', tag: 'the pupil', keeps: 'one rule with and', of: 60,
    make: function (r) {
      var old = range(STATION_AGE, STATION_AGE + 4), young = range(STATION_AGE - 3, STATION_AGE), five, extra;
      do {   // one pupil for each way the two halves can turn out, and one more
        five = [['boy', r.pick(old)], ['boy', r.pick(young)], ['girl', r.pick(old)], ['girl', r.pick(young)]];
        do { extra = [r.pick(['boy', 'girl']), r.pick(young.concat(old))]; } while (five.some(function (p) { return p[0] === extra[0] && p[1] === extra[1]; }));
        five = r.shuffle(five.concat([extra]));
      } while (sameList(five.map(function (p) { return p.join(' '); }).sort(), PUPILS_PRINTED));
      var and = function (p) { return p[0] === 'boy' && p[1] >= STATION_AGE; }, or = function (p) { return p[0] === 'boy' || p[1] >= STATION_AGE; };
      var blank = function (p) {
        var boy = p[0] === 'boy', oldEnough = p[1] >= STATION_AGE;
        return pick(pupilSays(p), CAN, and(p) ? 'can' : 'cannot', [and(p) ? ['cannot', 'Both halves are true: he is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more.']
          : ['can', boy ? '`age >= ' + STATION_AGE + '` is false for ' + p[1] + ', and `and` needs both halves to be true.' : oldEnough ? '`boy` is false for a girl, and `and` needs both halves to be true.' : 'Both halves are false for her.']]);
      };
      var nAnd = five.filter(and).length, nOr = five.filter(or).length, boys = five.filter(function (p) { return p[0] === 'boy'; }).length;
      return {
        spec: { pupils: five },
        stem: [
          P('Boys aged ' + STATION_AGE + ' and above do pull-ups. Everyone else does inclined pull-ups, with the feet on the ground. The program holds `boy`, which is true or false, and `age`.'),
          CODE('station'),
          P('Five pupils come to the station. Who can go to the pull-up bar?')
        ],
        parts: [
          part('Choose for each pupil', [five.slice(0, 3).map(blank), five.slice(3).map(blank)], { why: '`and` is true only when both halves are true: a boy, and ' + STATION_AGE + ' or older.' }),
          part('A classmate writes `or` in place of `and`', [[num('pupils of the five who go to the pull-up bar now', nOr, [[nAnd, 'That is the count with `and`. With `or`, one true half is enough.'],
            [boys, 'A girl of ' + STATION_AGE + ' or more makes `age >= ' + STATION_AGE + '` true, and `or` needs only one true half.'], [5, 'For a girl under ' + STATION_AGE + ' both halves are false, so `or` is false as well.']])]],
            { why: '`or` is false only when both halves are false: a girl under ' + STATION_AGE + '.' })
        ]
      };
    }
  });

  var BAR_PRINTS = ['pull-ups', 'inclined', 'nothing'], NESTED_CASES = [];
  (function () {
    var all = [['boy', 16], ['boy', 17], ['boy', 12], ['boy', 13], ['girl', 13], ['girl', 15], ['girl', 17]], sort = function (p) { return p[0] === 'girl' ? 2 : p[1] >= STATION_AGE ? 0 : 1; };
    all.forEach(function (a) { all.forEach(function (b) { if (sort(a) !== sort(b)) NESTED_CASES.push([a, b]); }); });
  })();
  kind('B2.3.2', {
    id: 'nested', q: 7, land: 2, form: 'Why like that?', tag: 'where the else stands', keeps: 'the two tests and the two prints', list: NESTED_CASES,
    make: function (r, item) {
      var one = function (p) { return p[0] !== 'boy' ? 'nothing' : p[1] >= STATION_AGE ? 'pull-ups' : 'inclined'; };   // program 1: the else belongs to the inner if
      var two = function (p) { return p[0] !== 'boy' ? 'inclined' : p[1] >= STATION_AGE ? 'pull-ups' : 'nothing'; };   // program 2: the else belongs to the outer if
      var why = function (p, n) {
        var boy = p[0] === 'boy', oldEnough = p[1] >= STATION_AGE, notOld = '`age >= ' + STATION_AGE + '` is false for ' + p[1] + '.', notBoy = '`boy` is false for a girl.';
        if (boy && oldEnough) return { inclined: 'He is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more: both tests are true.', nothing: 'He is a boy, and ' + p[1] + ' is ' + STATION_AGE + ' or more: both tests are true.' };
        if (n === 1) return boy ? { nothing: 'In program 1 the `else` belongs to the inner `if`. For this boy the outer test is true and the inner test is false, so the `else` runs.', 'pull-ups': notOld }
          : { inclined: 'In program 1 the `else` is set in under `if boy:`. A girl never reaches it.', 'pull-ups': notBoy };
        return boy ? { inclined: 'In program 2 the `else` belongs to `if boy:`. For this boy the inner test is asked, it is false, and the inner `if` has no `else`.', 'pull-ups': notOld }
          : { nothing: 'In program 2 the `else` stands in line with `if boy:`, so it runs when `boy` is false.', 'pull-ups': notBoy };
      };
      var blanks = function (p) {
        return [1, 2].map(function (n) {
          var right = (n === 1 ? one : two)(p), hint = why(p, n);
          return pick(pupilSays(p) + ': program ' + n + ' prints', BAR_PRINTS, right, BAR_PRINTS.filter(function (o) { return o !== right; }).map(function (o) { return [o, hint[o]]; }));
        });
      };
      return {
        spec: { cases: item },
        stem: [
          P('Two programs have the same five lines. In program 2, the last two lines are set in less. In Java, braces do the job of the spaces.'),
          CODE('nested_a', { cap: 'Program 1' }),
          CODE('nested_b', { cap: 'Program 2' }),
          P('Choose "nothing" where a program prints nothing.')
        ],
        parts: [part('What each program prints', [blanks(item[0]), blanks(item[1])], { why: 'In Python, an `else` belongs to the `if` that it stands in line with.' })]
      };
    }
  });

  var CUTS = SITUPS.chain.map(function (g) { return g.op === '>' ? Number(g.n) + 1 : Number(g.n); });   // the lowest count of each grade from A to E: 43, 40, 37, 34 and 31
  function longChain(cuts) { // both ends of every band in its test, as a pupil of the page writes the chain
    var lines = [PY.situps[0], 'if situps > ' + (cuts[0] - 1) + ':', '    grade = ' + QS(GRADES[0])];
    for (var j = 1; j < cuts.length; j++) lines.push('elif situps >= ' + cuts[j] + ' and situps <= ' + (cuts[j - 1] - 1) + ':', '    grade = ' + QS(GRADES[j]));
    return lines.concat(['else:', '    grade = ' + QS(SITUPS.other), PY.situps[13]]);
  }
  if (!sameList(longChain(CUTS).slice(0, 7), PY.situps_long)) throw new Error('the long chain is not the one that the page prints');
  function longGrade(lines, n) { // the grade under the first test of a long chain that is true for a count
    for (var i = 1; i < lines.length - 3; i += 2) {
      var m = /situps (>=?) (\d+)(?: and situps <= (\d+))?:$/.exec(lines[i]);
      if ((m[1] === '>' ? n > Number(m[2]) : n >= Number(m[2])) && (m[3] === undefined || n <= Number(m[3]))) return /"(\w+)"/.exec(lines[i + 1])[1];
    }
    return SITUPS.other;
  }
  function numbersChanged(a, b) { // how many numbers differ between two versions of a chain
    var x = a.join('\n').match(/\d+/g), y = b.join('\n').match(/\d+/g);
    return x.filter(function (n, i) { return n !== y[i]; }).length;
  }
  var BAND_MOVES = [];   // [the grade whose lowest count changes, by how much]
  range(0, 5).forEach(function (j) { BAND_MOVES.push([j, 1], [j, -1]); });
  kind('B2.3.2', {
    id: 'bands', q: 5, land: 2, form: 'Zhng it', tag: 'the tests', keeps: 'the grades that come out', list: BAND_MOVES,
    make: function (r, item) {
      var j = item[0], up = item[1] > 0, was = CUTS[j], now = was + item[1], G = GRADES[j], below = GRADES[j + 1], cuts = CUTS.slice();
      cuts[j] = now;
      var long = longChain(CUTS), longNew = longChain(cuts), forgetful = long.slice(), n = up ? was : now;   // n: the one count whose grade changes
      forgetful[1 + 2 * j] = longNew[1 + 2 * j];
      var shortNew = { chain: SITUPS.chain.map(function (g, i) { return i === j ? { test: 'situps ' + g.op + ' ' + (g.op === '>' ? now - 1 : now), op: g.op, n: String(g.op === '>' ? now - 1 : now), grade: g.grade } : g; }), other: SITUPS.other };
      var inLong = numbersChanged(long, longNew), inShort = numbersChanged(chainLines(SITUPS, PY.situps[0], PY.situps[13]), chainLines(shortNew, PY.situps[0], PY.situps[13]));
      var gets = longGrade(forgetful, n), should = chainWalk(shortNew, n).grade, ownTest = forgetful[1 + 2 * j].replace(/^(if|elif) /, '').replace(/:$/, '');
      if (should !== longGrade(longNew, n) || should !== (up ? below : G)) throw new Error('bands: the new table gives ' + n + ' the grade ' + should);
      var hole = gets !== should;
      return {
        spec: { lines: long, grade: G, start: now, count: n },
        stem: [
          P('Another pupil writes both ends of every band into its test. The grades come out the same as from the chain of the page, which names each cut once.'),
          LINES(long, 'Python: both ends of every band'),
          P('Next year the table changes in one place: grade ' + G + ' starts at ' + now + ' sit-ups, not at ' + was + '.')
        ],
        parts: [
          part('Numbers to change, so that every count gets its new grade', [[
            num('in the chain with both ends', inLong, [inLong === 2 ? [1, 'The test for grade ' + below + ' holds the same cut once more, as its upper end: `situps <= ' + (was - 1) + '`.'] : [2, 'Below grade ' + G + ' comes the `else`, and it has no test.'], [0, 'The cut is written into the tests as a number.']]),
            num('in the chain of the page', inShort, [[2, 'In the chain of the page, each cut is written once.'], [0, 'The cut is written into its test as a number.']])
          ]]),
          part('A pupil changes only the test for grade ' + G + ' in the chain with both ends', [
            [pick('the grade that this chain now gives for ' + n + ' sit-ups', GRADES, gets, hole
              ? [[G, '`' + ownTest + '` is false for ' + n + ' now.'], [below, 'The test for grade ' + below + ' still ends at `situps <= ' + (was - 1) + '`, so it is false for ' + n + '.']]
              : up ? [[G, '`' + ownTest + '` is false for ' + n + ' now, and no test below it is true.']]
                : [[below, 'The test for grade ' + G + ' is asked first, and it is true for ' + n + ' now.']])],
            [pick('the grade that ' + n + ' sit-ups should get next year', GRADES, should, up
              ? [[G, 'Grade ' + G + ' starts at ' + now + ' next year, and ' + n + ' is less than ' + now + '.'], below !== 'none' ? ['none', 'Only one cut moves. A count just below grade ' + G + ' gets grade ' + below + '.'] : null]
              : [[below, 'Grade ' + G + ' starts at ' + now + ' next year.']])]
          ], { why: hole
            ? 'The chain with both ends holds each cut twice. With only one of the two changed, ' + n + ' fits no test and falls to the `else`. The chain of the page names each cut once, and the order of its tests does the rest.'
            : inLong === 1 ? 'Below grade ' + G + ' comes the `else`, which has no test. So this cut is written once in both chains, and one change is enough.'
              : 'This time the pupil is lucky: the test for grade ' + G + ' is asked first and catches ' + n + '. But the test for grade ' + below + ' still says `situps <= ' + (was - 1) + '`, so the two numbers no longer agree.' })
        ]
      };
    }
  });

  function shuttleChain(rows, other) { return { chain: rows.map(function (g) { return { test: 'time ' + g[0] + ' ' + g[1], op: g[0], n: g[1], grade: g[2] }; }), other: other }; }
  var SHUTTLE = [shuttleChain([['<', '10.2', 'A'], ['<=', '10.3', 'B'], ['<=', '10.5', 'C'], ['<=', '10.7', 'D'], ['<=', '11.1', 'E']], 'none'),   // the two chains of the printed question: best first,
    shuttleChain([['>', '11.1', 'none'], ['>=', '10.8', 'E'], ['>=', '10.6', 'D'], ['>=', '10.4', 'C'], ['>=', '10.2', 'B']], 'A')];              // and slowest first
  var SHUTTLE_TIMES = [['9.9', '10.0', '10.1', '10.2', '10.3', '10.5', '10.6', '10.7', '10.8', '10.9', '11.0', '11.1', '11.2', '11.3'],   // one decimal place: the two chains agree. Not 10.4, the printed time
    ['10.15', '10.25', '10.45', '10.65', '10.85', '10.95', '11.05', '11.15'],                                                             // hundredths on which they agree
    ['10.31', '10.32', '10.38', '10.52', '10.55', '10.58', '10.72', '10.75', '10.78']];                                                   // hundredths between two cuts of the table. Not 10.35
  kind('B2.3.2', {
    id: 'shuttle', q: 8, land: 3, form: 'Like that also can?', tag: 'the direction', keeps: 'a table of five bands', of: 60,
    make: function (r) {
      var times = r.shuffle(SHUTTLE_TIMES.map(function (pool) { return r.pick(pool); }));
      var lines = SHUTTLE.map(function (c) { return chainLines(c, '', '').slice(1, -1); });
      return {
        spec: { lines: lines, times: times },
        stem: [
          P('In the shuttle run a lower time is better: grade A is for less than 10.2 seconds. Two pupils write a chain for `time`. Their chains give the same grade for every time with one decimal place.'),
          LINES(lines[0], 'Chain 1: best first'),
          LINES(lines[1], 'Chain 2: slowest first'),
          P('A stopwatch can also show hundredths of a second.')
        ],
        parts: [part('The grade that each chain gives', times.map(function (t) { return [gradePick(t + ' s: chain 1', SHUTTLE[0], t), gradePick(t + ' s: chain 2', SHUTTLE[1], t)]; }),
          { why: 'Chain 1 gives a grade to every time up to a cut. Chain 2 gives it to every time from a cut. For a time between two cuts of the table, such as 10.35, the two chains disagree. The table needs a rule for such times.' })]
      };
    }
  });

  var WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var DAY_TESTS = [   // [the test, what it says about a day, why]. The first three keep the rule: Saturday and Sunday only
    ['day == "Saturday" or day == "Sunday"', function (d) { return d === 'Saturday' || d === 'Sunday'; }, 'Each half compares `day` with one string, and `or` needs one true half.'],
    ['day in ("Saturday", "Sunday")', function (d) { return d === 'Saturday' || d === 'Sunday'; }, '`in` asks whether `day` is one of the two items.'],
    ['not (day != "Saturday" and day != "Sunday")', function (d) { return !(d !== 'Saturday' && d !== 'Sunday'); }, 'The brackets are true on the five other days, and `not` turns that round.'],
    ['day == ("Saturday" or "Sunday")', function (d) { return d === 'Saturday'; }, 'Python works out the brackets first: `"Saturday" or "Sunday"` is `"Saturday"`, the first string that is not empty. Sunday is lost.'],
    ['day == "Saturday" and day == "Sunday"', function () { return false; }, 'No day is Saturday and Sunday at once, and `and` needs both halves to be true.'],
    ['"Saturday" or "Sunday" == day', function () { return true; }, 'Python reads it as `"Saturday" or ("Sunday" == day)`. A string that is not empty counts as true, so the test is true on every day.'],
    ['day == "Sunday" or "Saturday"', function () { return true; }, 'Python reads it as `(day == "Sunday") or "Saturday"`. A string that is not empty counts as true, so the test is true on every day.'],
    ['day != "Saturday" or day != "Sunday"', function () { return true; }, 'On a Saturday, `day != "Sunday"` is true, and `or` needs only one true half. So the test is true on every day.'],
    ['day != "Saturday" and day != "Sunday"', function (d) { return d !== 'Saturday' && d !== 'Sunday'; }, 'This test is true on the five days that are not Saturday and not Sunday: the opposite of the rule.']
  ];
  var NTH_TEST = ['the first test', 'the second test', 'the third test'];
  kind('B2.3.2', {
    id: 'days', q: 9, land: 3, form: 'Gostan', tag: 'the fault', keeps: 'a rule with two days', of: 60,
    make: function (r) {
      var chosen = r.shuffle([r.pick(DAY_TESTS.slice(0, 3))].concat(r.sample(DAY_TESTS.slice(3), 2)));
      var count = function (t) { return WEEK.filter(t[1]).length; }, rule = chosen.filter(function (t) { return DAY_TESTS.indexOf(t) < 3; })[0];
      return {
        spec: { tests: chosen.map(function (t) { return t[0]; }) },
        stem: [
          P('When a public holiday falls on a Saturday or a Sunday, schools get the Monday after it off. A program should print `Monday off` when `day` is Saturday or Sunday, and `no extra day` on the five other days.'),
          LINES([PY.monday[0], 'if ___:'].concat(PY.monday.slice(2)), 'Python'),
          P('Three pupils fill the gap of line 2 in three ways. Python runs all three without an error message.'),
          TABLE(['pupil', 'the test in line 2'], chosen.map(function (t, i) { return [String(i + 1), '`' + t[0] + '`']; }))
        ],
        parts: [
          part('On how many of the seven days does each program print `Monday off`?', chosen.map(function (t, i) {
            var c = count(t);
            return [num(NTH_TEST[i], c, [0, 1, 2, 5, 7].filter(function (x) { return x !== c; }).map(function (x) { return [x, DAY_TESTS.indexOf(t) < 3 ? 'Try the test on a Wednesday, on a Saturday and on a Sunday. ' + t[2] : t[2]]; }))];
          })),
          part('Work back from the counts', [[pick('the test that keeps the rule', NTH_TEST, NTH_TEST[chosen.indexOf(rule)], chosen.filter(function (t) { return t !== rule; }).map(function (t) {
            return [NTH_TEST[chosen.indexOf(t)], 'With that test the program prints `Monday off` on ' + many(count(t), 'day', 'days') + ', not on Saturday and Sunday only.'];
          }))]], { why: chosen.map(function (t, i) { return 'Pupil ' + (i + 1) + ': ' + t[2]; }).join(' ') })
        ]
      };
    }
  });

  // tests to write in Java. Each gap has its right filling and the kind of thing that fills it
  var JAVA_TESTS = [
    { py: 'not boy and age >= 15', java: '___boy ___ age >= 15', gaps: [['not', '!'], ['join', '&&']] },
    { py: 'boy or age < 13', java: 'boy ___ age < 13', gaps: [['join', '||']] },
    { py: '37 <= situps <= 39', java: '37 <= situps ___ ___ <= 39', gaps: [['join', '&&'], ['name', 'situps']] },
    { py: 'grade == "A"', java: 'grade___("A")', gaps: [['equals', '.equals']] },
    { py: 'grade != "E"', java: '___grade.equals("E")', gaps: [['not', '!']] },
    { py: 'not (boy and age >= 15)', java: '___(boy ___ age >= 15)', gaps: [['not', '!'], ['join', '&&']] },
    { py: 'day == "Saturday" or day == "Sunday"', java: 'day___("Saturday") ___ day.equals("Sunday")', gaps: [['equals', '.equals'], ['join', '||']] },
    { py: 'age >= 15 and not boy', java: 'age >= 15 ___ ___boy', gaps: [['join', '&&'], ['not', '!']] },
    { py: 'situps > 42 or situps < 31', java: 'situps > 42 ___ situps < 31', gaps: [['join', '||']] },
    { py: 'boy and 34 <= situps <= 36', java: 'boy ___ 34 <= situps ___ situps <= 36', gaps: [['join', '&&'], ['join', '&&']] }
  ];
  var JAVA_GAPS = {
    not: { o: ['!', 'not', '~', '!='], say: { not: 'That is Python. Java writes "not" as a sign.', '~': 'In Java, `~` turns round the bits of a whole number. It does not work on true and false.', '!=': '`!=` compares two values. Here one value is turned round.' } },
    join: { o: ['&&', '||', 'and', 'or'], say: { and: 'That is Python. Java writes it with two signs.', or: 'That is Python. Java writes it with two signs.', '&&': '`&&` is Java\'s `and`, and `||` is its `or`.', '||': '`&&` is Java\'s `and`, and `||` is its `or`.' } },
    equals: { o: ['.equals', '==', '.is', '='], say: { '==': 'This compiles, and it can even seem to work. But for two strings, `==` asks whether they are the same object, not whether they hold the same letters.', '.is': 'A Java string has no method `is`.', '=': 'One `=` stores a value. It does not compare.' } },
    name: { o: ['situps', 'age', 'grade', '37'], say: { age: 'Both comparisons are about the same name.', grade: '`grade` is a string. Java cannot compare it with `<=`.', '37': 'Java cannot chain two comparisons. The second one needs its own left side.' } }
  };
  kind('B2.3.2', {
    id: 'java', q: 10, land: 3, form: 'Translate', tag: 'the language', keeps: 'tests from this flat', of: 60,
    make: function (r) {
      var rows = r.sample(JAVA_TESTS, 3), marks = [];
      rows.forEach(function (row, n) {
        marks.push(row.gaps.map(function (gap, g) {
          var kindOf = JAVA_GAPS[gap[0]];
          return pick('test ' + (n + 1) + ': ' + (row.gaps.length === 1 ? 'the gap' : g ? 'the second gap' : 'the first gap'), kindOf.o, gap[1], kindOf.o.filter(function (o) { return o !== gap[1]; }).map(function (o) { return [o, kindOf.say[o]]; }));
        }));
      });
      return {
        spec: { rows: rows.map(function (row) { return { py: row.py, java: row.java, options: row.gaps.map(function (gap) { return JAVA_GAPS[gap[0]].o; }) }; }) },
        stem: [
          P('Write each Python test in Java. `boy` is true or false, `age` and `situps` are whole numbers, and `grade` and `day` are strings. Java compares two strings with `.equals()`, as in `day.equals("Sunday")`.'),
          TABLE(['test', 'Python', 'Java, with gaps'], rows.map(function (row, n) { return [String(n + 1), '`' + row.py + '`', '`' + row.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'Java writes `and` as `&&`, `or` as `||` and `not` as `!`. It cannot chain two comparisons: each comparison needs both of its sides, and `&&` joins the two. Two strings are compared with `.equals()`.' })]
      };
    }
  });

  // ===================== B2.3.3 Loops =====================
  if (PY.letters[0] !== 'batter = 90' || PY.letters[2] !== 'while batter >= 20:' || PY.wafers[1] !== 'for wafer in range(1, 5):' || PY.toast[0] !== 'colour = 0' || PY.half[0] !== 'left = 60' || PY.moulds[3] !== '    for mould in range(4):') throw new Error('the loops of B2.3.3 are not the ones that the page prints');
  var LADLE = 20;   // every pass of the page's loop takes a ladle of 20 ml
  // the bowl program of the first page. test: another test for line 3, as a function of the batter
  function scoop(bowl, test) {
    var batter = bowl, made = 0, asked = 1;
    test = test || function (b) { return b >= LADLE; };
    while (test(batter)) { batter -= LADLE; made++; asked++; if (asked > 500) throw new Error('a loop that does not end'); }
    return { asked: asked, passes: made, made: made, batter: batter };
  }
  function withBowl(lines, bowl) { var out = lines.slice(); out[0] = out[0].replace('batter = 90', 'batter = ' + bowl); return out; }
  var BOWLS_REST = [35, 55, 65, 70, 75, 85, 95, 105, 110, 115, 125, 135, 145, 150, 155, 165, 170, 175, 185, 190];   // a part of a ladle is left over. The page's own bowls are not here: 90, 50, 130, 40, 15, 30
  var BOWLS_EVEN = [20, 60, 80, 100, 120, 140, 160, 180];   // nothing is left over
  var BOWLS_LOW = [5, 8, 10, 12, 16, 18, 19];               // less than one ladle

  kind('B2.3.3', {
    id: 'bowl', q: 1, land: 1, form: 'Trace', tag: 'the bowl', keeps: 'the six lines and the ladle of 20 ml', of: 60,
    make: function (r) {
      var bowls = r.shuffle([r.pick(BOWLS_REST), r.pick(BOWLS_EVEN), r.pick(BOWLS_LOW)]);
      var low = bowls.filter(function (b) { return b < LADLE; })[0];
      var row = function (b) {
        var s = scoop(b), rest = b % LADLE, small = b < LADLE;
        return [
          num(b + ' ml: tests asked', s.asked, [[s.passes, small ? 'The test is asked once. It is false, so the body never runs.' : 'The test that turns out false is asked too: one more than the passes.'], [s.asked + 1, 'The test is asked before every pass, and once more at the end.']]),
          num(b + ' ml: passes', s.passes, [small ? [1, b + ' is less than 20, so the first test is false. The body never runs.'] : rest ? [s.passes + 1, 'After ' + many(s.passes, 'pass', 'passes') + ', ' + rest + ' ml is left. That is less than a ladle, so the test is false.'] : [s.passes - 1, 'With exactly 20 ml left, `batter >= 20` is still true: one more pass.']]),
          num(b + ' ml: it prints `made`', s.made, [small ? [1, 'The body never runs, so `made` is still 0.'] : rest ? [s.made + 1, 'The last ' + rest + ' ml is less than a ladle: no love letter comes from it.'] : [s.made - 1, 'With exactly 20 ml left, the test is still true: one more love letter.']]),
          num(b + ' ml: it prints `batter`', s.batter, [small ? [0, 'The body never runs, so the bowl still holds ' + b + ' ml.'] : null, small ? [b - LADLE, 'The first test is false, so nothing is taken from the bowl.'] : null,
            !small && !rest ? [LADLE, 'With exactly 20 ml left, the test is still true: one more pass, and 0 is left.'] : null, !small && rest ? [rest - LADLE, 'When ' + rest + ' ml is left, the test is false. The loop stops there.'] : null])
        ];
      };
      return {
        spec: { bowls: bowls },
        stem: [P('Three more bowls of batter. For each bowl, put its number in line 1 and follow the program from its first test.'), CODE('letters')],
        parts: [
          part('The three bowls', bowls.map(row), { why: 'Every pass takes 20 ml and makes one love letter. The test is asked before every pass, and once more at the end, when it is false.' }),
          part('One bowl is too small', [[pick('the bowl for which the body never runs', bowls.map(function (b) { return b + ' ml'; }), low + ' ml',
            bowls.filter(function (b) { return b !== low; }).map(function (b) { return [b + ' ml', 'For this bowl the first test, `' + b + ' >= 20`, is true: the body runs.']; }))]])
        ]
      };
    }
  });

  // other ways to write the test of line 3. A bowl holds a whole number of ml, 20 or more.
  // differs: the bowls for which the program then prints other numbers: multiples of 20 (even), the other bowls (rest), or none
  var LOOP_TESTS = [
    { t: 'batter > 20', differs: 'even', f: function (b) { return b > 20; }, why: 'is false when exactly 20 ml is left, so one ladle of batter stays in the bowl' },
    { t: 'batter >= 21', differs: 'even', f: function (b) { return b >= 21; }, why: 'is false when exactly 20 ml is left, so one ladle of batter stays in the bowl' },
    { t: 'batter > 0', differs: 'rest', f: function (b) { return b > 0; }, why: 'is true while anything is left, so the last pass takes 20 ml from a bowl that holds less, and `batter` ends below 0' },
    { t: 'batter >= 1', differs: 'rest', f: function (b) { return b >= 1; }, why: 'is true while anything is left, so the last pass takes 20 ml from a bowl that holds less, and `batter` ends below 0' },
    { t: 'batter > 19', differs: 'none', f: function (b) { return b > 19; }, why: 'is the same test: for whole numbers, "more than 19" means "20 or more"' },
    { t: '20 <= batter', differs: 'none', f: function (b) { return 20 <= b; }, why: 'is the same comparison, read from the other side' },
    { t: 'not batter < 20', differs: 'none', f: function (b) { return !(b < 20); }, why: 'is the same test: "not less than 20" means "20 or more"' },
    { t: 'batter - 20 >= 0', differs: 'none', f: function (b) { return b - 20 >= 0; }, why: 'is the same test, with 20 taken from both sides' }
  ];
  var DIFFERS = { even: 'for a bowl that is a multiple of 20 ml', rest: 'for a bowl that is not a multiple of 20 ml', none: 'for no bowl' };
  kind('B2.3.3', {
    id: 'test', q: 2, land: 1, form: 'Like that also can?', tag: 'the test', keeps: 'the program of the first page, but for its test', of: 60,
    make: function (r) {
      var first = r.pick(LOOP_TESTS), second = r.pick(LOOP_TESTS.filter(function (x) { return x.differs !== first.differs; }));
      var bowl = r.bool() ? r.pick(BOWLS_EVEN.slice(1)) : r.pick(BOWLS_REST), page = scoop(bowl), marks = [];
      [first, second].forEach(function (x) {
        var s = scoop(bowl, x.f), other = s.made !== page.made;
        var hint = 'That is what the page\'s program prints. `' + x.t + '` ' + x.why + '.';
        marks.push([
          num('`' + x.t + '`: it prints `made`', s.made, [other ? [page.made, hint] : null]),
          num('`' + x.t + '`: it prints `batter`', s.batter, [other ? [page.batter, hint] : null])
        ]);
        marks.push([pick('`' + x.t + '`: it prints other numbers than the page\'s program', [DIFFERS.even, DIFFERS.rest, DIFFERS.none], DIFFERS[x.differs], [
          x.differs === 'even' ? [DIFFERS.rest, 'When less than a ladle is left, both tests are false. Try a bowl that leaves exactly 20 ml.'] : [DIFFERS.even, x.differs === 'rest' ? 'When 0 is left, both tests are false. Try a bowl that leaves a part of a ladle.' : 'When exactly 20 ml is left, `' + x.t + '` is true, as the page\'s test is.'],
          x.differs === 'none' ? [DIFFERS.rest, 'When less than 20 ml is left, `' + x.t + '` is false, as the page\'s test is.'] : [DIFFERS.none, x.differs === 'even' ? 'Try a bowl of 60 ml. When exactly 20 ml is left, `' + x.t + '` is false, and the page\'s test is true.' : 'Try a bowl of 70 ml. When 10 ml is left, `' + x.t + '` is still true, and 20 ml more is taken.']
        ])]);
      });
      return {
        spec: { bowl: bowl, tests: [first.t, second.t] },
        stem: [
          P('Two cousins write the test of line 3 in other ways: `while ' + first.t + ':` and `while ' + second.t + ':`. Like that also can? A bowl holds a whole number of ml, 20 or more. This bowl holds ' + bowl + ' ml.'),
          LINES(withBowl(PY.letters, bowl), 'Python: the page\'s program with this bowl')
        ],
        parts: [part('What each cousin\'s program does', marks, { why: '`' + first.t + '` ' + first.why + '. `' + second.t + '` ' + second.why + '.' })]
      };
    }
  });

  var LOOP_KNOWN = ['fold each of the 60 love letters in a tin', 'stick a label on each of 3 tins', 'add up the counts of four evenings', 'write a tag for each of 12 orders'];
  var LOOP_DEPENDS = ['toast a wafer until it is golden', 'scoop while the bowl holds a ladle or more', 'fan the charcoal until it glows', 'take orders until the batter runs out'];
  var FOR_FAULTS = ['takes batter that the bowl does not hold', 'stops with a ladle or more still in the bowl', 'makes as many as the other program'];
  kind('B2.3.3', {
    id: 'loop', q: 3, land: 1, form: 'Compare', tag: 'the loop', keeps: 'the two programs, with another bowl', of: 60,
    make: function (r) {
      var size = r.pick(['low', 'low', 'low', 'low', 'high', 'high', 'high', 'high', 'equal']);
      var bowl = size === 'low' ? r.pick([10, 20, 25, 35, 45, 55, 60, 65, 70, 75]) : size === 'high' ? r.pick([100, 105, 110, 120, 125, 140, 150, 160]) : r.pick([80, 85, 95]);
      var w = scoop(bowl), left = bowl - 4 * LADLE, fault = FOR_FAULTS[left < 0 ? 0 : left >= LADLE ? 1 : 2];
      var jobs = r.shuffle([r.pick(LOOP_KNOWN), r.pick(LOOP_DEPENDS)]);
      var blind = 'The `for` loop does not look at the bowl. Its header fixes four passes.';
      return {
        spec: { bowl: bowl, jobs: jobs },
        stem: [
          P('The counting program of the second page and the program of the first page get the same bowl: ' + bowl + ' ml.'),
          CODE('wafers', { cap: 'The counting program', edits: [['batter = 90', 'batter = ' + bowl]], java: [['batter = 90', 'batter = ' + bowl]], mark: [] }),
          CODE('letters', { cap: 'The program of the first page', edits: [['batter = 90', 'batter = ' + bowl]], java: [['batter = 90', 'batter = ' + bowl]], mark: [] })
        ],
        parts: [
          part('With a bowl of ' + bowl + ' ml', [
            [num('the counting program, last line: `wafer`', 4, [[5, 'The count stops before 5.'], w.made !== 4 ? [w.made, blind] : null]),
              num('the counting program, last line: `batter`', left, [w.batter !== left ? [w.batter, 'That is what the `while` loop leaves. ' + blind] : null, [bowl - 5 * LADLE, 'The count stops before 5: four passes.']])],
            [num('the `while` program prints `made`', w.made, [w.made !== 4 ? [4, 'The `while` loop asks the bowl before every pass. It does not count to four.'] : null]),
              num('the `while` program prints `batter`', w.batter, [w.batter !== left ? [left, 'The `while` loop asks the bowl before every pass, and stops when less than a ladle is left.'] : null])],
            [pick('the counting program', FOR_FAULTS, fault, [
              left < 0 ? null : [FOR_FAULTS[0], 'After four passes, ' + left + ' ml is left. Nothing was taken that the bowl did not hold.'],
              left >= LADLE ? null : [FOR_FAULTS[1], left < 0 ? 'It ends below 0: it took more than the bowl held.' : 'After four passes, ' + left + ' ml is left. That is less than a ladle.'],
              left >= 0 && left < LADLE ? null : [FOR_FAULTS[2], 'The `while` program makes ' + w.made + ', and the counting program always makes 4.']
            ])]
          ], { why: 'The header of the `for` loop fixes four passes before the loop starts. The `while` loop asks its test before every pass, so the bowl decides.' }),
          part('Which loop suits each job better?', [jobs.map(function (job) {
            var known = LOOP_KNOWN.indexOf(job) >= 0;
            return pick(job, ['for', 'while'], known ? 'for' : 'while', [[known ? 'while' : 'for', known ? 'The number of passes is known before the loop starts. A `for` loop counts them.' : 'Nobody knows the number of passes before the loop starts. A `while` loop asks its test before every pass.']]);
          })])
        ]
      };
    }
  });

  // a header that the page does not print, with the values that its variable takes
  function headerPy(r, shape) {
    var x = r.pick(['wafer', 'tin', 'fold', 'mould', 'row']), a = 0, b, s = 1, vals = [], i, text;
    if (shape === 'n') { b = r.pick([3, 4, 6, 7, 8, 9]); text = 'range(' + b + ')'; }
    else if (shape === 'ab') { a = r.int(1, 4); b = a + r.int(3, 7); if (a === 1 && b === 5) b = 6; text = 'range(' + a + ', ' + b + ')'; }
    else { s = r.pick([2, 5, 10, 20]); a = r.pick([0, s]); b = a + s * (r.int(3, 6) - 1) + r.int(1, s); text = 'range(' + a + ', ' + b + ', ' + s + ')'; }
    for (i = a; i < b; i += s) vals.push(i);
    return { lang: 'Python', text: 'for ' + x + ' in ' + text + ':', vals: vals, shape: shape, x: x, a: a, b: b, s: s };
  }
  function headerJava(r, shape) {
    var x = r.pick(['tin', 'left', 'wafer', 'row', 'fold']), a, b, s = 1, vals = [], i, test, step;
    if (shape === 'le') { a = r.int(0, 3); b = a + r.int(3, 6); for (i = a; i <= b; i++) vals.push(i); test = ' <= '; step = '++'; }
    else if (shape === 'lt') { a = r.int(0, 3); b = a + r.int(3, 7); for (i = a; i < b; i++) vals.push(i); test = ' < '; step = '++'; }
    else if (shape === 'gt') { a = r.int(5, 10); b = r.int(0, a - 4); for (i = a; i > b; i--) vals.push(i); test = ' > '; step = '--'; }
    else if (shape === 'ge') { a = r.int(5, 10); b = r.int(1, a - 3); for (i = a; i >= b; i--) vals.push(i); test = ' >= '; step = '--'; }
    else { s = r.pick([2, 5, 10]); a = r.pick([0, s]); b = a + s * (r.int(3, 6) - 1) + r.int(1, s); for (i = a; i < b; i += s) vals.push(i); test = ' < '; step = ' += ' + s; }
    return { lang: 'Java', text: 'for (int ' + x + ' = ' + a + '; ' + x + test + b + '; ' + x + step + ') {', vals: vals, shape: shape, x: x, a: a, b: b, s: s };
  }
  kind('B2.3.3', {
    id: 'header', q: 4, land: 2, form: 'Predict', tag: 'the header', keeps: 'a body that prints the loop variable', of: 60,
    make: function (r) {
      var py = r.sample(['n', 'ab', 'abs'], 2), jv = r.sample(['le', 'lt', 'gt', 'ge', 'step'], 2);
      var heads = r.shuffle([headerPy(r, py[0]), headerPy(r, py[1])]).concat(r.shuffle([headerJava(r, jv[0]), headerJava(r, jv[1])]));
      var count = 'Write the values out and count them: the first is ';
      var marks = heads.map(function (h, n) {
        var first = h.vals[0], last = h.vals[h.vals.length - 1], passes = h.vals.length, x = '`' + h.x + '`', up = h.shape !== 'gt' && h.shape !== 'ge';
        var beyond = up ? last + h.s : last - 1;
        return [
          num('header ' + (n + 1) + ': first value', first, [h.shape === 'n' ? [1, '`range(' + h.b + ')` starts at 0.'] : null, h.shape === 'gt' || h.shape === 'ge' ? [h.b, 'This loop counts down. It starts at ' + h.a + '.'] : null]),
          num('header ' + (n + 1) + ': last value', last, [
            h.lang === 'Python' ? [h.b, '`range` stops before ' + h.b + '.'] : null,
            h.shape === 'le' ? [h.b - 1, '`<=` lets ' + x + ' reach ' + h.b + '.'] : null,
            h.shape === 'lt' || h.shape === 'step' ? [h.b, 'The loop goes on while ' + x + ' is less than ' + h.b + '. It does not reach ' + h.b + '.'] : null,
            h.shape === 'gt' ? [h.b, 'The loop goes on while ' + x + ' is more than ' + h.b + '. It does not reach ' + h.b + '.'] : null,
            h.shape === 'ge' ? [h.b + 1, '`>=` lets ' + x + ' reach ' + h.b + '.'] : null,
            [beyond, 'After ' + last + ' comes ' + beyond + ', and for ' + beyond + ' the test is false.']
          ]),
          num('header ' + (n + 1) + ': passes', passes, [[passes + 1, count + first + ' and the last is ' + last + '.'], [passes - 1, count + first + ' and the last is ' + last + '.'],
            h.s > 1 ? [h.b - h.a, 'The variable goes up by ' + h.s + ' in every pass, not by 1.'] : null])
        ];
      });
      return {
        spec: { headers: heads.map(function (h) { return { lang: h.lang, text: h.text }; }) },
        stem: [
          P('Only the header changes, and the body prints the loop variable. For each header, give the first value that is printed, the last value, and the number of passes.'),
          TABLE(['header', 'language', 'the first line of the loop'], heads.map(function (h, n) { return [String(n + 1), h.lang, '`' + h.text + '`']; }), '', true)
        ],
        parts: [part('The four headers', marks, { why: 'A header has a start, a test and a step. Python\'s `range(a, b, s)` starts at `a`, goes up by `s`, and stops before `b`. Java writes the three parts out: the loop goes on while its test is true.' })]
      };
    }
  });

  // the gecko's changes to one line of the program of the first page (Python)
  var GECKO_LINES = {
    reset: { says: 'It moves line 2, `made = 0`, into the loop, as the first line of the body.', mark: [3], why: 'In every pass, `made` is set to 0 and then one is added, so it ends at 1. A start value belongs before the loop. Java does not compile this program: a name declared inside the braces of a loop is unknown after them.' },
    after: { says: 'It moves line 5 out of the loop: the line now starts at the left edge.', mark: [5], why: 'Only line 4 is in the loop now. The line that counts runs once, after the loop has ended.' },
    one: { says: 'It changes line 5.', mark: [5], why: 'Line 5 now stores 1 in every pass. To count, it must add to what `made` already holds.' },
    twice: { says: 'It changes line 5.', mark: [5], why: '`made` starts at 0, and 0 + 0 is 0. `made` never leaves 0.' },
    start: { says: 'It changes line 2.', mark: [2], why: 'The count starts one too high, so it ends one too high.' },
    swap: { says: 'It makes lines 4 and 5 change places.', mark: [4, 5], why: 'The two lines of the body do not use each other\'s names, so their order does not matter here. Not every change is a fault.' },
    plus: { says: 'It changes one sign in line 4.', mark: [4], why: '`batter` grows by 20 in every pass, so `batter >= 20` stays true. In Python this loop never ends. In Java it does end, after about 107 million passes: an `int` that passes its largest value turns negative.' },
    lost: { says: 'It changes line 4.', mark: [4], why: 'Line 4 works out `batter - 20` and stores the result nowhere. `batter` never changes, so the test stays true. Java does not compile this line: it is not a statement.' }
  };
  function geckoLines(v, bowl) {
    var L = withBowl(PY.letters, bowl);
    if (v === 'reset') return [L[0], L[2], '    ' + L[1], L[3], L[4], L[5]];
    if (v === 'after') return [L[0], L[1], L[2], L[3], L[4].trim(), L[5]];
    if (v === 'one') L[4] = '    made = 1';
    if (v === 'twice') L[4] = '    made = made + made';
    if (v === 'start') L[1] = 'made = 1';
    if (v === 'swap') return [L[0], L[1], L[2], L[4], L[3], L[5]];
    if (v === 'plus') L[3] = '    batter = batter + 20';
    if (v === 'lost') L[3] = '    batter - 20';
    return L;
  }
  // what `made` and `batter` hold after each of the first passes, and what the program prints (ends: false when it never ends)
  function geckoRun(v, bowl, most) {
    var batter = bowl, made = v === 'start' ? 1 : 0, after = [];
    while (batter >= LADLE && after.length < most) {
      if (v === 'reset') made = 0;
      if (v === 'plus') batter += LADLE; else if (v !== 'lost') batter -= LADLE;
      if (v === 'one') made = 1; else if (v === 'twice') made = made + made; else if (v !== 'after') made = made + 1;
      after.push([made, batter]);
    }
    var ends = batter < LADLE;
    if (ends && v === 'after') made = made + 1;
    return { after: after, ends: ends, made: made, batter: batter };
  }
  var GECKO_DOES = ['prints the same numbers', 'prints other numbers', 'never ends'];
  var GECKO_33 = [];
  ['reset', 'after', 'one', 'twice', 'start', 'swap', 'plus', 'lost'].forEach(function (v) { [60, 70, 80, 100, 110, 120, 150, 170].forEach(function (b) { GECKO_33.push([v, b]); }); });
  kind('B2.3.3', {
    id: 'line', q: 5, land: 2, form: 'Sabo', tag: 'one line', keeps: 'the program of the first page, but for one line', bug: true, list: GECKO_33,
    make: function (r, item) {
      var v = item[0], bowl = item[1], g = GECKO_LINES[v], run = geckoRun(v, bowl, 500), page = scoop(bowl), two = run.after[1];
      var does = !run.ends ? GECKO_DOES[2] : run.made === page.made && run.batter === page.batter ? GECKO_DOES[0] : GECKO_DOES[1];
      var whole = [pick('the program', GECKO_DOES, does, GECKO_DOES.filter(function (d) { return d !== does; }).map(function (d) {
        return [d, d === GECKO_DOES[2] ? 'In every pass `batter` goes down by 20, so the test turns false in the end.'
          : d === GECKO_DOES[0] ? (run.ends ? 'The page\'s program prints ' + page.made + ' ' + page.batter + ' for this bowl. Follow the gecko\'s lines for two passes and see what `made` holds.' : 'Follow `batter` for two passes. Does it come nearer to 20?')
          : run.ends ? 'Follow the gecko\'s lines to the end. The numbers come out as before.' : 'Follow `batter` for two passes. Does it come nearer to 20?'];
      }))];
      if (run.ends) whole.push(num('it prints `made`', run.made, [run.made !== page.made ? [page.made, 'That is what the page\'s program prints. ' + g.why.split('. ')[0].replace(/\.$/, '') + '.'] : null]), num('it prints `batter`', run.batter, []));
      else whole.push(num('`batter` after 10 passes', run.after[9][1], [[bowl - 10 * LADLE, 'Look at line 4 again: `batter` does not go down.'], v === 'plus' ? [bowl, 'Line 4 adds 20 in every pass.'] : [bowl + 10 * LADLE, 'Line 4 stores nothing: `batter` stays as it is.']]));
      return {
        spec: { lines: geckoLines(v, bowl), bowl: bowl },
        stem: [P('The gecko changes the Python program of the first page in one place. ' + g.says + ' The bowl holds ' + bowl + ' ml.'), LINES(geckoLines(v, bowl), 'Python, after the gecko', g.mark)],
        parts: [
          part('After two passes of the loop', [[
            num('`made`', two[0], [two[0] !== 2 ? [2, v === 'reset' ? 'Every pass starts with `made = 0`. Then one is added.' : v === 'after' ? 'The line that counts is no longer in the loop.' : v === 'one' ? '`made = 1` stores 1. It does not add.' : v === 'twice' ? '0 + 0 is 0.' : '`made` starts at 1 now, so it is one ahead.'] : null]),
            num('`batter`', two[1], [two[1] !== bowl - 2 * LADLE ? [bowl - 2 * LADLE, v === 'plus' ? 'Line 4 now adds 20 in every pass.' : 'Line 4 works out `batter - 20` and stores the result nowhere.'] : null])
          ]]),
          part('The whole run', [whole], { why: g.why })
        ]
      };
    }
  });

  var STOP_REASONS = ['the tin was full', 'the batter ran low', 'both at once'];
  kind('B2.3.3', {
    id: 'second', q: 6, land: 2, form: 'Zhng it', tag: 'a second reason to stop', keeps: 'the program of the first page and its ladle', of: 60,
    make: function (r) {
      var tin = r.pick([12, 24, 30, 36, 40, 48]), rest = [0, 5, 10, 15];
      var full = r.bool(0.25) ? LADLE * tin + r.pick(rest) : LADLE * tin + r.pick([100, 140, 200, 260, 300, 400]);
      var low = LADLE * r.int(Math.ceil(tin / 3), tin - 2) + r.pick(rest), bowls = r.shuffle([full, low]);
      var lines = PY.letters.slice();
      lines[2] = 'while batter >= 20 ___ made ___ ' + tin + ':';
      var row = function (b) {
        var made = Math.min(tin, Math.floor(b / LADLE)), batter = b - LADLE * made;
        var why = STOP_REASONS[made === tin && batter < LADLE ? 2 : made === tin ? 0 : 1];
        return [
          num(b + ' ml: it prints `made`', made, [made === tin && Math.floor(b / LADLE) !== tin ? [Math.floor(b / LADLE), 'The tin holds ' + tin + '. The loop stops when `made` reaches ' + tin + '.'] : null, made !== tin ? [tin, 'The batter runs low first: after ' + many(made, 'pass', 'passes') + ', ' + batter + ' ml is left.'] : null]),
          num(b + ' ml: it prints `batter`', batter, [made === tin && batter !== b % LADLE ? [b % LADLE, 'The loop stops at ' + tin + ' love letters. The rest of the batter stays in the bowl.'] : null]),
          pick(b + ' ml: the loop stopped because', STOP_REASONS, why, [
            why === STOP_REASONS[0] ? null : [STOP_REASONS[0], why === STOP_REASONS[2] ? 'The tin is full, and the bowl holds less than a ladle as well: ' + batter + ' ml.' : '`made` ends at ' + made + '. The tin holds ' + tin + '.'],
            why === STOP_REASONS[1] ? null : [STOP_REASONS[1], why === STOP_REASONS[2] ? 'The batter is too low, and `made` has reached ' + tin + ' as well.' : batter + ' ml is left: enough for more.'],
            why === STOP_REASONS[2] ? null : [STOP_REASONS[2], why === STOP_REASONS[0] ? batter + ' ml is left: enough for more. Only the tin stopped the loop.' : '`made` ends at ' + made + ', and the tin holds ' + tin + '. Only the batter stopped the loop.']
          ])
        ];
      };
      return {
        spec: { tin: tin, bowls: bowls, lines: lines },
        stem: [P('Grandma also wants to stop when a tin is full. This tin holds ' + tin + ' love letters. Zhng the test of line 3 in the Python program: it gets a second part.'), LINES(lines, 'Python, with two gaps in line 3', [3])],
        parts: [
          part('Fill the two gaps of line 3', [[
            pick('the first gap', ['and', 'or'], 'and', [['or', 'With `or`, the loop goes on while one of the two tests is still true. It would take batter from a bowl that is too low, or overfill the tin.']]),
            pick('the second gap', ['<', '<=', '==', '>'], '<', [['<=', 'When `made` is ' + tin + ', `made <= ' + tin + '` is still true: one love letter too many.'], ['==', '`made` starts at 0, so `made == ' + tin + '` is false at once. The body never runs.'], ['>', '`made` starts at 0, so `made > ' + tin + '` is false at once. The body never runs.']])
          ]], { why: 'The loop goes on while both things are true: the bowl holds a ladle or more, and the tin still has room. So the two tests are joined by `and`.' }),
          part('The new program with two bowls: put each number in line 1', bowls.map(row)),
          part('After the loop', [[pick('the test that tells the program "the tin is full"', ['made == ' + tin, 'batter < 20', 'made < ' + tin, 'batter >= 20'], 'made == ' + tin, [
            ['batter < 20', 'That says that the batter is too low. The tin may still have room.'], ['made < ' + tin, 'That is true while the tin still has room.'],
            ['batter >= 20', 'When the tin fills just as the batter runs low, this is false, and the tin is full all the same.']
          ])]], { why: 'A loop with two reasons to stop does not say which one stopped it. The lines after the loop must ask.' })
        ]
      };
    }
  });

  // loops whose body can, or cannot, run no times at all. ask: a name of the loop and a value for which its body does not run
  var RUN_LOOPS = [
    { t: 'while batter >= 20:', lang: 'Python', can: true, why: 'With less than 20 ml in the bowl, the first test is false.', ask: { name: 'batter', o: ['19', '20', '21', '40', 'no value'], a: '19', say: { 'no value': 'With 19 ml, the first test `19 >= 20` is false.', 20: '`>=` is true at exactly 20: one pass.', 21: '21 is 20 or more: the body runs.', 40: '40 is 20 or more: the body runs.' } } },
    { t: 'while made < 60:', lang: 'Python', can: true, why: 'When `made` is already 60 or more, the first test is false.', ask: { name: 'made', o: ['0', '6', '59', '60', 'no value'], a: '60', say: { 'no value': 'With `made` at 60, the first test `60 < 60` is false.', 0: '0 is less than 60: the body runs.', 6: '6 is less than 60: the body runs.', 59: '59 is less than 60: the body runs.' } } },
    { t: 'for tin in range(1, 4):', lang: 'Python', can: false, why: 'The header itself fixes three passes: 1, 2 and 3.' },
    { t: 'for wafer in range(n):', lang: 'Python', can: true, why: 'When `n` is 0, `range(n)` holds no numbers.', ask: { name: 'n', o: ['0', '1', '2', '10', 'no value'], a: '0', say: { 'no value': '`range(0)` holds no numbers, so there is nothing to count through.', 1: '`range(1)` holds one number, 0: one pass.', 2: '`range(2)` holds 0 and 1: two passes.', 10: '`range(10)` holds ten numbers: ten passes.' } } },
    { t: 'for fold in range(2):', lang: 'Python', can: false, why: 'The header itself fixes two passes: 0 and 1.' },
    { t: 'for item in plate:', lang: 'Python', can: true, why: 'An empty list has no items to visit.', ask: { name: 'plate', o: ['[]', '[0]', '[""]', '[[]]', 'no value'], a: '[]', say: { 'no value': 'A list can be empty, `[]`, and then there is no item to visit.', '[0]': 'This list holds one item, the number 0: one pass.', '[""]': 'This list holds one item, a text with no characters: one pass.', '[[]]': 'This list holds one item, an empty list: one pass.' } } },
    { t: 'for count in [52, 0, 61, 47]:', lang: 'Python', can: false, why: 'The list has four items, so the body runs four times. A 0 in the list is still an item.' },
    { t: 'while True:', lang: 'Python', can: false, why: 'The first test is true, so the body starts at least once. Only a `break` in the body ends this loop.' },
    { t: 'do { ... } while (colour < 100);', lang: 'Java', can: false, why: 'The test stands at the bottom: the body has run once before the test is asked.', ask: { name: 'colour', o: ['0', '99', '100', '140', 'no value'], a: 'no value', say: { 0: 'From 0 the body runs, as it does from every value: the test comes after it.', 99: 'From 99 the body runs, as it does from every value: the test comes after it.', 100: '`100 < 100` is false, but the test is asked only after the first pass.', 140: '`140 < 100` is false, but the test is asked only after the first pass.' } } },
    { t: 'for (int tin = 1; tin <= tins; tin++) {', lang: 'Java', can: true, why: 'When `tins` is 0, the first test, `1 <= 0`, is false.', ask: { name: 'tins', o: ['0', '1', '2', '3', 'no value'], a: '0', say: { 'no value': 'With `tins` at 0, the first test `1 <= 0` is false.', 1: '`1 <= 1` is true: one pass.', 2: '`1 <= 2` is true: the body runs.', 3: '`1 <= 3` is true: the body runs.' } } },
    { t: 'while (batter >= 20) {', lang: 'Java', can: true, why: 'With less than 20 ml in the bowl, the first test is false.' },
    { t: 'for (int left = 3; left > 0; left--) {', lang: 'Java', can: false, why: 'The header itself fixes three passes: 3, 2 and 1.' }
  ];
  kind('B2.3.3', {
    id: 'runs', q: 7, land: 2, form: 'Can or not?', tag: 'the kind of loop', keeps: 'the question: can the body run no times at all?', of: 60,
    make: function (r) {
      var rows, ok = false, count = function (f) { return rows.filter(f).length; };
      while (!ok) {
        rows = r.sample(RUN_LOOPS, 5);
        ok = count(function (x) { return x.can; }) >= 2 && count(function (x) { return !x.can; }) >= 2 && count(function (x) { return x.lang === 'Java'; }) >= 1 && count(function (x) { return x.ask; }) >= 1;
      }
      var withAsk = rows.filter(function (x) { return x.ask; }), never = withAsk.filter(function (x) { return !x.can; });
      var asked = never.length && r.bool(0.5) ? never[0] : r.pick(withAsk), at = rows.indexOf(asked) + 1;      // the loop that is asked about can be one that always runs
      var picks = rows.map(function (x, n) { return pick('loop ' + (n + 1), CAN, x.can ? 'can' : 'cannot', [[x.can ? 'cannot' : 'can', x.why]]); });
      var names = ['n', 'made', 'batter', 'tins'].filter(function (name) { return rows.some(function (x) { return new RegExp('\\b' + name + '\\b').test(x.t); }); }).map(function (name) { return '`' + name + '`'; });
      var list = rows.some(function (x) { return /\bplate\b/.test(x.t); });
      return {
        spec: { loops: rows.map(function (x) { return { lang: x.lang, text: x.t }; }), ask: { loop: at, name: asked.ask.name, o: asked.ask.o } },
        stem: [
          P('Five loops, each shown by its first line.' + (names.length ? ' ' + names.join(', ').replace(/, ([^,]+)$/, ' and $1') + (names.length > 1 ? ' are whole numbers' : ' is a whole number') + (list ? ', and `plate` is a list.' : '.') : list ? ' `plate` is a list.' : '') + ' Can the body of each loop run no times at all?'),
          TABLE(['loop', 'language', 'the first line'], rows.map(function (x, n) { return [String(n + 1), x.lang, '`' + x.t + '`']; }), '', true)
        ],
        parts: [
          part('Can the body run no times at all?', [picks.slice(0, 3), picks.slice(3)], { why: 'A loop with its test at the top can stop before its first pass. A `for` loop over fixed numbers, or over a list that is written out, has its passes fixed. A loop with its test at the bottom has run once before the test is asked.' }),
          part('A value for loop ' + at, [[pick('a value of `' + asked.ask.name + '` for which the body runs no times', asked.ask.o, asked.ask.a, asked.ask.o.filter(function (o) { return o !== asked.ask.a; }).map(function (o) { return [o, asked.ask.say[o]]; }))]])
        ]
      };
    }
  });

  var TOAST_TOP = { py: ['colour = 0', 'while colour < 100:', '    colour = colour + 40', 'print(colour)'], jv: ['int colour = 0;', 'while (colour < 100) {', '    colour = colour + 40;', '}', 'System.out.println(colour);'] };
  var TOAST_STARTS = [];
  [10, 20, 30, 50, 70, 80, 90].forEach(function (lo) { [110, 120, 130, 140, 150].forEach(function (hi) { TOAST_STARTS.push([lo, hi]); }); });   // not the starts of the page: 0, 60 and 100
  kind('B2.3.3', {
    id: 'place', q: 8, land: 2, form: 'Why like that?', tag: 'the place of the test', keeps: 'the two loops: 40 a time, golden at 100', list: TOAST_STARTS,
    make: function (r, item) {
      var starts = r.shuffle(item), top = function (lines, s) { var out = lines.slice(); out[0] = out[0].replace('colour = 0', 'colour = ' + s); return out; };
      var run = function (s, atTop) { var c = s, n = 0; if (atTop) { while (c < 100) { c += 40; n++; } } else { do { c += 40; n++; } while (c < 100); } return [n, c]; };
      var early = function (x) { return [x[0] > 1 ? [x[0] - 1, 'After ' + many(x[0] - 1, 'pass', 'passes') + ', `colour` is ' + (x[1] - 40) + '. That is still below 100, so the loop goes on.'] : null, [x[0] + 1, 'After ' + many(x[0], 'pass', 'passes') + ', `colour` is ' + x[1] + '. That is not below 100, so the loop stops.']]; };
      var short = function (x) { return [x[0] > 1 ? [x[1] - 40, x[1] - 40 + ' is still below 100, so 40 more is added.'] : null, [x[1] + 40, 'At ' + x[1] + ' the loop stops: ' + x[1] + ' is not below 100.']]; };
      var row = function (s) {
        var b = run(s, false), t = run(s, true), same = b[0] === t[0];
        return [
          num('from ' + s + ', bottom: passes', b[0], same ? early(b) : [[0, 'The body runs once before the test is asked.']]),
          num('from ' + s + ', bottom: it prints', b[1], same ? short(b) : [[s, 'The body has run once: 40 was added before the test was asked.']]),
          num('from ' + s + ', top: passes', t[0], same ? early(t) : [[1, 'The test is asked first, and `' + s + ' < 100` is false. The body never runs.']]),
          num('from ' + s + ', top: it prints', t[1], same ? short(t) : [[s + 40, 'The first test is false, so nothing is added.']])
        ];
      };
      return {
        spec: { starts: starts, top: TOAST_TOP.py },
        stem: [
          P('Some wafers come back for a second toasting, so `colour` can start above 0. The loop of the page asks its test at the bottom, after the body. A cousin puts the test at the top.'),
          CODE('toast', { cap: 'The page: the test at the bottom' }),
          BOTH(TOAST_TOP.py, TOAST_TOP.jv, 'The cousin: the test at the top'),
          P('Two wafers come back. One starts with `colour` at ' + starts[0] + ' and the other at ' + starts[1] + '. Put each number in line 1 of both programs.')
        ],
        parts: [
          part('The two wafers in the two programs', starts.map(row), { why: 'With the test at the bottom, the body runs once before the test is asked. With the test at the top, a test that is false at the start stops the loop before its first pass.' }),
          part('Why they differ', [[pick('the two programs differ only when, before the first pass, the test at the top is', ['already false', 'still true'], 'already false', [['still true', 'While `colour < 100` is true, both loops add 40 and go on in the same way. Look at the wafer that starts above 100.']])]])
        ]
      };
    }
  });

  if (PY.moulds[0] !== 'batter = 130') throw new Error('the stove program is not the one that the page prints');
  // the program with a row of moulds: the inner loop fills every mould of a round. mend: it stops when the bowl is too low
  function stove(bowl, m, mend) {
    var batter = bowl, made = 0, asked = 1, i;
    while (batter >= LADLE) { for (i = 0; i < m; i++) { if (mend && batter < LADLE) break; batter -= LADLE; made++; } asked++; }
    return { made: made, batter: batter, asked: asked };
  }
  var STOVES = [];
  [2, 3, 5, 6].forEach(function (m) { [1, 2].forEach(function (k) { range(0, m).forEach(function (j) { [0, 10].forEach(function (rest) {
    var bowl = LADLE * (m * k + j) + rest;
    if ([130, 90, 50, 40, 30].indexOf(bowl) < 0) STOVES.push([m, bowl]);
  }); }); }); });
  kind('B2.3.3', {
    id: 'stove', q: 9, land: 2, form: 'Trace', tag: 'the stove', keeps: 'one loop inside the other', list: STOVES,
    make: function (r, item) {
      var m = item[0], bowl = item[1], lines = PY.moulds.slice();
      lines[0] = 'batter = ' + bowl;
      lines[3] = '    for mould in range(' + m + '):';
      var mended = lines.slice(0, 4).concat(['        if batter < 20:', '            break'], lines.slice(4));
      var a = stove(bowl, m, false), b = stove(bowl, m, true), wrong = a.made !== b.made, rounds = a.asked - 1;
      var whole = 'The inner loop does not look at the bowl. Once a round starts, all ' + m + ' moulds are filled.';
      return {
        spec: { lines: lines, mended: mended },
        stem: [
          P('Grandma now has a row of ' + m + ' moulds on the stove, and she fills them all in every round. The bowl holds ' + bowl + ' ml.'),
          LINES(lines, 'Python'),
          P('Two new lines at the top of the inner body mend the program.'),
          LINES(mended, 'Python, mended', [5, 6])
        ],
        parts: [
          part('The first program', [
            [num('it prints `made`', a.made, [wrong ? [b.made, whole] : null, [a.made + m, 'After ' + many(rounds, 'round', 'rounds') + ', `batter` is ' + nf(a.batter) + ', and the test of line 3 is false.']]),
              num('it prints `batter`', a.batter, [wrong ? [b.batter, whole] : null])],
            [num('times that the test of line 3 is asked', a.asked, [[rounds, 'The test that turns out false is asked too.'], [a.made + 1, 'The test of line 3 is asked once before each round of ' + m + ' moulds, not before each mould.']])]
          ], { why: 'The test of line 3 is asked before each round, and a round fills all ' + m + ' moulds, whatever the bowl holds.' + (wrong ? ' So the last round takes batter that is not there.' : ' With this bowl, the last round ends just as the batter runs low.') }),
          part('The mended program', [
            [num('it prints `made`', b.made, [wrong ? [a.made, 'The new lines stop the round when less than a ladle is left.'] : null]),
              num('it prints `batter`', b.batter, [wrong ? [a.batter, 'The new lines stop the round when less than a ladle is left. `batter` cannot go below 0 now.'] : null])],
            [pick('`break` leaves', ['the inner loop only', 'both loops', 'the whole program'], 'the inner loop only', [['both loops', '`break` ends the loop that it stands in: here, the `for` loop. The test of line 3 is asked again after it.'], ['the whole program', '`break` ends one loop. The last line still prints.']])]
          ], { why: wrong ? '`break` leaves the inner loop only. Then the test of line 3 is asked again. It is false, because less than a ladle is left, so the outer loop ends too.' : 'With this bowl every round finds enough batter, so the new lines never reach `break`. When they do, `break` leaves the inner loop only, and the test of line 3 is asked again.' })
        ]
      };
    }
  });

  // a Python header and its Java, with one or two gaps. Each gap: the choices, the right one, and a word on each wrong one
  function javaLoop(r, shape) {
    var x = r.pick(['wafer', 'tin', 'fold', 'mould']), X = '`' + x + '`', a, b, s;
    var cmp = function (bound) { return { o: ['<', '<=', '>', '>='], a: '<', say: { '<=': 'Then ' + X + ' also takes the value ' + bound + '. `range` stops before it.', '>': 'Then the first test is false, and the body never runs.', '>=': 'Then the first test is false, and the body never runs.' } }; };
    if (shape === 'n') {
      b = r.pick([3, 4, 6, 8, 12]);
      return { py: 'for ' + x + ' in range(' + b + '):', java: 'for (int ' + x + ' = ___; ' + x + ' ___ ' + b + '; ' + x + '++) {',
        gaps: [{ o: ['0', '1', String(b)], a: '0', say: { 1: '`range(' + b + ')` starts at 0.' } }, cmp(b)].map(function (g, i) { if (!i) g.say[b] = 'Then the first test is false, and the body never runs.'; return g; }) };
    }
    if (shape === 'ab') {
      a = r.int(1, 3); b = a + r.int(3, 6);
      return { py: 'for ' + x + ' in range(' + a + ', ' + b + '):', java: 'for (int ' + x + ' = ' + a + '; ' + x + ' ___ ' + b + '; ___) {',
        gaps: [cmp(b), { o: [x + '++', x + '--', x + ' + 1', x + ' = 1'], a: x + '++', say: (function () { var say = {};
          say[x + '--'] = 'Then ' + X + ' goes down, away from ' + b + '. The loop does not stop where it should.';
          say[x + ' + 1'] = 'This works out a number and stores it nowhere. Java does not compile it.';
          say[x + ' = 1'] = 'This sets ' + X + ' back to 1 in every pass, so the loop never ends.';
          return say; })() }] };
    }
    if (shape === 'abs') {
      s = r.pick([2, 5, 10]); a = r.pick([0, s]); b = a + s * r.int(3, 5);
      return { py: 'for ' + x + ' in range(' + a + ', ' + b + ', ' + s + '):', java: 'for (int ' + x + ' = ' + a + '; ' + x + ' < ' + b + '; ___) {',
        gaps: [{ o: [x + ' += ' + s, x + '++', x + ' + ' + s, x + ' = ' + s], a: x + ' += ' + s, say: (function () { var say = {};
          say[x + '++'] = 'Then ' + X + ' goes up by 1 in every pass, not by ' + s + '.';
          say[x + ' + ' + s] = 'This works out a number and stores it nowhere. Java does not compile it.';
          say[x + ' = ' + s] = 'This sets ' + X + ' to ' + s + ' in every pass, so the loop never ends.';
          return say; })() }] };
    }
    var sign = { o: [':', 'in', '=', '->'], a: ':', say: { 'in': 'That is Python. Java writes a colon here.', '=': 'One `=` stores a value. Here the loop visits each item of the list in turn.', '->': 'Java uses this arrow in other places, not in the header of a loop.' } };
    if (shape === 'texts') return { py: 'for item in plate:', java: 'for (___ item ___ plate) {', list: '`plate` holds strings',
      gaps: [{ o: ['String', 'str', 'int', 'char'], a: 'String', say: { str: 'That is Python\'s name for the type. Java spells it `String`.', 'int': 'The items of `plate` are strings.', 'char': 'A `char` is one character. Each item of `plate` is a whole string.' } }, sign] };
    return { py: 'for count in evenings:', java: 'for (___ count ___ evenings) {', list: '`evenings` holds whole numbers',
      gaps: [{ o: ['int', 'String', 'number', 'boolean'], a: 'int', say: { String: 'The items of `evenings` are whole numbers.', number: 'Java has no type of this name.', 'boolean': 'A `boolean` is true or false. Each item of `evenings` is a whole number.' } }, sign] };
  }
  kind('B2.3.3', {
    id: 'java', q: 10, land: 3, form: 'Translate', tag: 'the language', keeps: 'counting loops and loops over a list', of: 60,
    make: function (r) {
      var shapes = r.sample(['n', 'ab', 'abs', r.pick(['texts', 'numbers'])], 3), rows = shapes.map(function (s) { return javaLoop(r, s); });
      var lists = rows.filter(function (row) { return row.list; }).map(function (row) { return row.list; });
      var marks = rows.map(function (row, n) {
        return row.gaps.map(function (g, i) {
          return pick('header ' + (n + 1) + ': ' + (row.gaps.length === 1 ? 'the gap' : i ? 'the second gap' : 'the first gap'), g.o, g.a, g.o.filter(function (o) { return o !== g.a; }).map(function (o) { return [o, g.say[o]]; }));
        });
      });
      return {
        spec: { rows: rows.map(function (row) { return { py: row.py, java: row.java, options: row.gaps.map(function (g) { return g.o; }) }; }) },
        stem: [
          P('Write each Python header in Java, so that the loop variable takes the same values in the same order.' + (lists.length ? ' In the Java program, ' + lists[0] + '.' : '')),
          TABLE(['header', 'Python', 'Java, with gaps'], rows.map(function (row, n) { return [String(n + 1), '`' + row.py + '`', '`' + row.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'A Java counting loop writes out its three parts: the start, the test that lets the loop go on, and the step. `range(a, b)` starts at `a` and stops before `b`, so the test is `<`. A loop over a list names the type of an item, then the item, a colon and the list.' })]
      };
    }
  });

  var HALVES = range(18, 101).filter(function (n) { return n !== 60 && n !== 30; }).map(function (n, i) { return [n, [2, 4, 5, 6][i % 4]]; });   // what is left at the start, and the days of the question that works back. Not the page's 60 and 3
  kind('B2.3.3', {
    id: 'half', q: 11, land: 3, form: 'Gostan', tag: 'the step', keeps: 'the program that halves', list: HALVES,
    make: function (r, item) {
      var start = item[0], days = item[1];
      var tin = [], up = [], left = start, top = start;
      while (left > 1) { left = Math.floor(left / 2); tin.push(left); }
      while (top > 1) { top = Math.ceil(top / 2); up.push(top); }
      var least = Math.pow(2, days), most = 2 * least - 1, lines = PY.half.slice();
      lines[0] = 'left = ' + start;
      return {
        spec: { start: start, days: days },
        stem: [
          P('After the New Year, ' + start + ' love letters are left. Every day the family eats half of what is left. When the number is odd, the bigger half is eaten.'),
          LINES(lines, 'Python'),
          P('In Java, line 4 is `left = left / 2;`. Between two whole numbers that are not negative, Java\'s `/` drops the remainder, as Python\'s `//` does.')
        ],
        parts: [
          part('Follow the program', [
            [seq('left after each day, in order', tin, [sameList(tin, up) ? null : [up, 'When the number is odd, the bigger half is eaten, so the smaller half stays. `//` drops the remainder.'], [[start].concat(tin.slice(0, -1)), 'Start with what is left after the first day, and go on to the last day.'], [tin.slice(0, -1), 'When 2 or 3 are left, the test `left > 1` is still true: one more day.']])],
            [num('it prints `days`', tin.length, [[tin.length - 1, 'When 2 or 3 are left, the test `left > 1` is still true: one more day.'], [tin.length + 1, 'When 1 is left, the test `1 > 1` is false. The loop stops there.']]),
              num('it prints `left`', 1, [[0, 'The loop stops when 1 is left: `1 > 1` is false.']])]
          ]),
          part('Gostan. Next door, the love letters lasted exactly ' + days + ' days: the program printed `' + days + ' 1`', [[
            num('at the start there were at least', least, [[least - 1, 'Try ' + (least - 1) + ': it is down to 1 after ' + many(days - 1, 'day', 'days') + '.'], [least / 2, 'Try ' + (least / 2) + ': it is down to 1 after ' + many(days - 1, 'day', 'days') + '.']]),
            num('and at most', most, [[most + 1, 'Try ' + (most + 1) + ': it needs ' + (days + 1) + ' days.'], [least, 'More than ' + least + ' can also last ' + days + ' days. Try ' + (least + 1) + '.']])
          ]], { why: 'Work back from the end. Before the last day, 2 or 3 were left. One day earlier, 4 to 7. Each day back doubles both ends: ' + days + ' days back, ' + least + ' to ' + most + '.' })
        ]
      };
    }
  });

  if (PY.garland_a[2] !== '    line = line + "o-"' || PY.garland_b[0] !== 'line = "o"' || PY.garland_b[2] !== '    line = line + "-o"') throw new Error('the garland programs are not the ones that the page prints');
  var GARLANDS = [];
  [3, 4, 6, 7].forEach(function (n) { ['o', '@'].forEach(function (f) {   // not the page's five flowers
   ['-', '='].forEach(function (k) { ['more', 'fewer'].forEach(function (slip) { GARLANDS.push([n, f, k, slip]); }); }); }); });
  kind('B2.3.3', {
    id: 'knot', q: 12, land: 3, form: 'Compare', tag: 'the knot', keeps: 'a knot between one flower and the next', list: GARLANDS,
    make: function (r, item) {
      var n = item[0], f = item[1], k = item[2], slip = item[3];
      var prog = function (start, passes, add) { return ['line = ' + QS(start), 'for flower in range(' + passes + '):', '    line = line + ' + QS(add), 'print(line)']; };
      var out = function (start, passes, add) { var s = start, i; for (i = 0; i < passes; i++) s += add; return s; };
      var three = r.shuffle([
        { what: 'ring', a: ['', n, f + k] },                                             // the page's program 1: a knot after every flower
        { what: 'string', a: [f, n - 1, k + f] },                                        // the page's program 2: a knot between two flowers
        slip === 'more' ? { what: 'more', a: [f, n, k + f] } : { what: 'fewer', a: ['', n - 1, f + k] }   // a classmate's mix of the two
      ]);
      var says = three.map(function (p) { return out.apply(null, p.a); }), at = function (what) { return 'program ' + (three.map(function (p) { return p.what; }).indexOf(what) + 1); };
      var names = ['program 1', 'program 2', 'program 3'], string = out(f, n - 1, k + f), ring = out('', n, f + k);
      var texts = sameWidth(three.map(function (p, i) {
        return said('program ' + (i + 1) + ' prints', says[i], [
          p.what === 'string' ? null : [string, 'Count the passes. Each pass adds ' + QS(p.a[2]) + ' to the line.'],
          p.what === 'ring' ? null : [ring, 'Look at the start value of `line`, and at what each pass adds.']
        ]);
      }));
      return {
        spec: { n: n, flower: f, knot: k, programs: three.map(function (p) { return prog.apply(null, p.a); }) },
        stem: [P('A flower seller strings ' + n + ' jasmine flowers, with a knot between one flower and the next. In the output, `' + f + '` is a flower and `' + k + '` is a knot. Three pupils write a program for the string.')]
          .concat(three.map(function (p, i) { return LINES(prog.apply(null, p.a), 'Program ' + (i + 1)); })),
        parts: [
          part('What each program prints', texts.map(function (t) { return [t]; })),
          part('Count the knots', [[
            num('knots between ' + n + ' flowers in a row', n - 1, [[n, 'A knot stands between two flowers. The last flower has no knot after it.']]),
            num('knots in a garland of ' + n + ' flowers, tied into a ring', n, [[n - 1, 'In a ring, the last flower is tied to the first: one more knot.']])
          ]]),
          part('The right program for each job', [[
            pick('the right program for the string', names, at('string'), names.filter(function (x) { return x !== at('string'); }).map(function (x) { return [x, 'A string of ' + n + ' flowers prints as `' + string + '`: ' + n + ' flowers and ' + (n - 1) + ' knots.']; })),
            pick('the right program for the garland', names, at('ring'), names.filter(function (x) { return x !== at('ring'); }).map(function (x) { return [x, 'A ring has a knot after every flower, the last one too: ' + n + ' flowers and ' + n + ' knots.']; }))
          ]], { why: 'In a row, the knots stand between the flowers: one fewer than the flowers. So one flower goes on the line before the loop, and each pass adds a knot and a flower. In a ring every flower has a knot after it, so each pass can add a flower and a knot.' })
        ]
      };
    }
  });

  var YUSHENG = ['carrot', 'radish', 'fish', 'pomelo', 'peanuts', 'crisps'];
  if (PY.yusheng[0] !== 'plate = [' + YUSHENG.map(QS).join(', ') + ']' || PY.yusheng[3] !== '    if item == "fish":' || PY.yusheng[4] !== '        continue') throw new Error('the yusheng program is not the one that the page prints');
  var SKIPS = ['this pass', 'the whole loop', 'the program'];
  kind('B2.3.3', {
    id: 'word', q: 13, land: 3, form: 'Sabo', tag: 'one word', keeps: 'the program and its ingredients', bug: true, of: 60,
    make: function (r) {
      var plate = r.sample(YUSHENG, r.pick([4, 5, 5, 6, 6])), off = YUSHENG.filter(function (x) { return plate.indexOf(x) < 0; });
      var skip = off.length && r.bool(0.2) ? r.pick(off) : r.pick(plate), at = plate.indexOf(skip), on = at >= 0, n = plate.length;
      var lines = PY.yusheng.slice();
      lines[0] = 'plate = [' + plate.map(QS).join(', ') + ']';
      lines[3] = '    if item == ' + QS(skip) + ':';
      var cont = on ? n - 1 : n, brk = on ? at : n, unseen = on ? n - 1 - at : 0;
      var absent = 'This plate has no ' + skip + ', so the test of line 4 is never true.';
      return {
        spec: { lines: lines },
        stem: [
          P('At a New Year dinner, each ingredient of the yusheng goes on the plate with a good wish. One guest does not eat ' + skip + ', so no wish is made for the ' + skip + '. This Python program counts the wishes.'),
          LINES(lines, 'Python')
        ],
        parts: [
          part('The program as it stands', [[num('it prints', cont, [on ? [n, 'For the ' + skip + ', `continue` skips the rest of the pass, so line 6 does not count it.'] : [n - 1, absent], on ? [at, '`continue` ends this pass only. The loop goes on with the next ingredient.'] : null])]]),
          part('The gecko changes `continue` to `break`', [[
            num('now it prints', brk, [on && brk !== cont ? [cont, '`break` leaves the loop at the ' + skip + '. The ingredients after it are never visited.'] : null, on ? [at + 1, 'The pass with the ' + skip + ' ends before line 6, so it adds no wish.'] : [0, absent]]),
            num('ingredients on the plate that the loop never visits now', unseen, [on ? [unseen + 1, 'The loop does visit the ' + skip + ': that is where it meets `break`. Count the ingredients after it.'] : [1, absent], on && n - 1 !== unseen ? [n - 1, 'The ingredients before the ' + skip + ' were visited, and they got their wishes.'] : null])
          ]], { why: !on ? absent + ' Neither word is ever reached, so both programs print ' + n + '.' : unseen ? '`break` ends the whole loop at the ' + skip + ', so ' + many(unseen, 'ingredient after it is', 'ingredients after it are') + ' never visited.' : 'Nothing comes after the ' + skip + ' on this plate. The loop ends there anyway, so here the two words give the same number.' }),
          part('The two words', [[
            pick('`continue` skips the rest of', SKIPS, SKIPS[0], [[SKIPS[1], 'After `continue`, the loop goes on with the next item.'], [SKIPS[2], 'After `continue`, the loop goes on with the next item.']]),
            pick('`break` skips the rest of', SKIPS, SKIPS[1], [[SKIPS[0], 'After `break`, no more items are visited.'], [SKIPS[2], 'After `break`, the lines below the loop still run: line 7 prints.']])
          ]])
        ]
      };
    }
  });

  // ===================== B2.3.4 Functions and modularization =====================
  // the two functions of the page, as the page's program works them out
  function plural4(n, word) { return n === 1 ? '1 ' + word : n + ' ' + word + 's'; }
  function notice4(lifts, hours) { return plural4(lifts, 'lift') + ' closed for ' + plural4(hours, 'hour'); }
  function flip4(n, word) { return n === 1 ? '1 ' + word + 's' : n + ' ' + word; }   // the "s" the wrong way round
  var THINGS4 = ['bin', 'lamp', 'gate', 'pump', 'door', 'tap', 'sign', 'pipe', 'ramp', 'cart'];   // not the words of the page
  var FUNCS4 = PY.notices.slice(0, 9);
  function SCREEN(lines, cap) { var b = { t: 'code', lang: 'text', lines: lines }; if (cap) b.cap = cap; return b; }   // what the screen shows: no line numbers
  function FROM(n, block) { block.from = n; return block; }   // a listing whose first line has this number
  function FOLD(text, block) { block.fold = text; return block; }   // a listing kept closed until asked for
  var FIRST4 = 'The two functions, as the first page prints them';

  var CALLS4 = [];   // not the calls of the page: (1, 2), (2, 1) and (3, 1)
  [3, 4, 5, 6, 8, 12, 24, 48].forEach(function (h) { CALLS4.push([1, h]); });
  [4, 5, 6, 7, 8].forEach(function (l) { CALLS4.push([l, 1]); });
  [[1, 1], [2, 3], [2, 6], [2, 12], [3, 2], [3, 4], [3, 24], [4, 2], [4, 8], [5, 3], [5, 12], [6, 2], [6, 5]].forEach(function (c) { CALLS4.push(c); });
  var LINE3_IN = ['the first call of plural only', 'the second call of plural only', 'both calls of plural', 'neither call of plural'];   // options are plain text: a backtick would show
  var WORDS4 = ['"lift"', '"hour"', '"lifts"', '"hours"'];
  kind('B2.3.4', {
    id: 'call', q: 1, land: 1, form: 'Trace', tag: 'the call', keeps: 'the two functions of the first page', list: CALLS4,
    make: function (r, item) {
      var l = item[0], h = item[1], what = plural4(l, 'lift'), period = plural4(h, 'hour'), all = notice4(l, h);
      var in3 = l === 1 && h === 1 ? 2 : l === 1 ? 0 : h === 1 ? 1 : 3;
      var ess = function (n) { return n === 1 ? 'When `n` is 1, line 3 hands back the word as it is, without an "s".' : 'When `n` is not 1, line 4 adds an "s" to the word.'; };
      var texts = sameWidth([
        said('`notice(' + l + ', ' + h + ')` hands back', all, [
          [flip4(l, 'lift') + ' closed for ' + period, 'Look at the first call of `plural` again. ' + ess(l)],
          [what + ' closed for ' + flip4(h, 'hour'), 'Look at the second call of `plural` again. ' + ess(h)],
          l !== h ? [notice4(h, l), 'The first argument, ' + l + ', is the number of lifts.'] : null]),
        said('the first call hands back', what, [[flip4(l, 'lift'), ess(l)], [period, 'The first call is the one in line 7, for the lifts.']]),
        said('the second call hands back', period, [[flip4(h, 'hour'), ess(h)], [what, 'The second call is the one in line 8, for the hours.']])
      ]);
      var runs = 'Line 3 runs when the test `n == 1` is true. `n` is ' + l + ' in the first call and ' + h + ' in the second.';
      return {
        spec: { call: [l, h] },
        stem: [
          P('The office prints one more notice: `print(notice(' + l + ', ' + h + '))`. Follow its three calls through the two functions of the first page.'),
          LINES(FUNCS4, 'Python: the two functions')
        ],
        parts: [
          part('The three calls', [
            [num('`notice`: `lifts` gets', l, [l !== h ? [h, 'The first argument goes to the first parameter: `lifts` gets ' + l + '.'] : null]),
              num('`notice`: `hours` gets', h, [l !== h ? [l, 'The second argument goes to the second parameter: `hours` gets ' + h + '.'] : null]), texts[0]],
            [num('the first call of `plural`: `n` gets', l, [l !== h ? [h, 'Line 7 is the first call: `plural(lifts, "lift")`. `lifts` holds ' + l + '.'] : null]),
              pick('the first call: `word` gets', WORDS4, WORDS4[0], [[WORDS4[1], 'Line 7 is the first call, and it passes "lift".'], [WORDS4[2], 'The call passes "lift". Any "s" is added inside `plural`, in line 4.'], [WORDS4[3], 'Line 7 is the first call, and it passes "lift".']]), texts[1]],
            [num('the second call of `plural`: `n` gets', h, [l !== h ? [l, 'Line 8 is the second call: `plural(hours, "hour")`. `hours` holds ' + h + '.'] : null]),
              pick('the second call: `word` gets', WORDS4, WORDS4[1], [[WORDS4[0], 'Line 8 is the second call, and it passes "hour".'], [WORDS4[3], 'The call passes "hour". Any "s" is added inside `plural`, in line 4.'], [WORDS4[2], 'Line 8 is the second call, and it passes "hour".']]), texts[2]]
          ]),
          part('One line, two calls', [[pick('line 3, `return "1 " + word`, runs in', LINE3_IN, LINE3_IN[in3], LINE3_IN.map(function (o) { return [o, runs]; }))]])
        ]
      };
    }
  });

  var PRINTS4 = [];
  THINGS4.forEach(function (w, i) { PRINTS4.push([1, w]); PRINTS4.push([[2, 3, 4, 6, 7, 9][i % 6], w]); PRINTS4.push([[5, 8, 10, 12, 20, 30][(i + 3) % 6], w]); });
  kind('B2.3.4', {
    id: 'print', q: 2, land: 1, form: 'Compare', tag: 'one word, twice', keeps: 'the cousin\'s version, with `print` for `return`', list: PRINTS4,
    make: function (r, item) {
      var n = item[0], w = item[1], one = n === 1, lines = PY.says.slice();
      lines[5] = 'print(plural(' + n + ', ' + QS(w) + '))';
      var shown = one ? ['1 ' + w, '1 ' + w + 's', 'None'] : [n + ' ' + w + 's', 'None'], before = shown[shown.length - 2];
      var not3 = 'The test `' + n + ' == 1` is false, so line 3 does not run. Line 4 prints the word with an "s".';
      var texts = sameWidth([
        said('the first line', shown[0], [one ? ['1 ' + w + 's', 'Line 3 comes first, and it prints "1 ' + w + '". The function then goes on to line 4.'] : [n + ' ' + w, not3], ['None', 'The lines inside the function print first. `None` comes last, from line 6.']], true),
        said('the line before the last', before, [one ? ['1 ' + w, 'That is the first line. `print` does not end the function: line 4 runs next and prints "1 ' + w + 's".'] : [n + ' ' + w, not3], ['None', '`None` is the last line. The line before it comes from line 4.']], true),
        said('the last line', 'None', [[before, 'That text was printed inside the function. The function hands nothing back, so line 6 prints `None`.'], [plural4(n, w), 'Nothing is handed back to line 6: the function has no `return`. Line 6 prints `None`.']], true)
      ]);
      return {
        spec: { lines: lines },
        stem: [
          P('A cousin writes `print` for `return`, twice. This is the cousin\'s Python version of `plural`, with a main line for ' + many(n, w, w + 's') + '.'),
          LINES(lines, 'Python: the cousin\'s version')
        ],
        parts: [
          part('What this version shows', [
            [num('lines shown', shown.length, one ? [[1, 'Line 3 prints, and the function goes on: `print` does not end a function. Line 4 prints too. Then line 6 prints what the call hands back.'], [2, 'Three lines print: one from line 3, one from line 4, and one from line 6.']] : [[1, 'Line 4 prints inside the function. Then line 6 prints what the call hands back.'], [3, not3]])],
            texts
          ]),
          part('The two words', [[
            pick('after a `print` line, a function', ['goes on to its next line', 'ends and hands a value back', 'starts again at its first line'], 'goes on to its next line', [['ends and hands a value back', 'That is what `return` does. `print` only shows text on the screen.'], ['starts again at its first line', 'Nothing sends a function back to its first line. After `print`, the next line runs.']]),
            pick('a function that ends without `return` hands back', ['None', '0', 'an empty text', 'the text printed last'], 'None', [['0', 'Python hands back `None`, which is not a number.'], ['an empty text', 'Python hands back `None`. Printed, it shows as the word None.'], ['the text printed last', 'Printing does not hand anything back. The caller gets `None`.']])
          ]], { why: 'Only `return` hands a value to the place of the call, and ends the function. In Java this version needs a `void` header, and its main line does not compile: there is no value to print.' })
        ]
      };
    }
  });

  var SAME4 = [   // bodies that hand back the page's text for every n, and what each does when n is 0
    { body: PY.cousin_1.slice(1), zero: '`0 != 1` is true, so the "s" is added.' },
    { body: ['    if n == 1:', '        return str(n) + " " + word', '    return str(n) + " " + word + "s"'], zero: '`0 == 1` is false, so the last line adds the "s".' },
    { body: ['    ending = "s"', '    if n == 1:', '        ending = ""', '    return str(n) + " " + word + ending'], zero: '`0 == 1` is false, so `ending` stays "s".' },
    { body: ['    if n != 1:', '        return str(n) + " " + word + "s"', '    return "1 " + word'], zero: '`0 != 1` is true: the branch with the "s".' }
  ];
  var DIFF4 = [   // bodies that differ from the page when n is 0
    { body: PY.cousin_2.slice(1), zero: function (w) { return '0 ' + w; }, why: 'Its test is `n > 1`. That is false for 0, so 0 gets no "s".' },
    { body: ['    if n < 2:', '        return str(n) + " " + word', '    return str(n) + " " + word + "s"'], zero: function (w) { return '0 ' + w; }, why: 'Its test is `n < 2`. That is true for 0, so 0 gets no "s".' },
    { body: ['    text = str(n) + " " + word', '    if n >= 2:', '        text = text + "s"', '    return text'], zero: function (w) { return '0 ' + w; }, why: 'Its test is `n >= 2`. That is false for 0, so 0 gets no "s".' },
    { body: ['    if n == 0:', '        return "no " + word + "s"', '    if n == 1:', '        return "1 " + word', '    return str(n) + " " + word + "s"'], zero: function (w) { return 'no ' + w + 's'; }, why: 'It has a branch of its own for 0.' }
  ];
  var BODIES4 = [];   // every pair of one body of each sort, in both orders, but for the pair that the page prints
  SAME4.forEach(function (s, si) { DIFF4.forEach(function (d, di) { [true, false].forEach(function (first, k) {
    if (si === 0 && di === 0) return;
    var n = BODIES4.length;
    BODIES4.push([si, di, first, THINGS4[(n * 3) % 10]]);
    BODIES4.push([si, di, first, THINGS4[(n * 3 + 5 + k) % 10]]);
  }); }); });
  kind('B2.3.4', {
    id: 'body', q: 3, land: 1, form: 'Like that also can?', tag: 'the body', keeps: 'the header of `plural`', list: BODIES4,
    make: function (r, item) {
      var same = SAME4[item[0]], diff = DIFF4[item[1]], sameAt = item[2] ? 1 : 2, diffAt = 3 - sameAt, w = item[3];
      var cousins = item[2] ? [same.body, diff.body] : [diff.body, same.body];
      var page0 = '0 ' + w + 's', diff0 = diff.zero(w), call = '`plural(0, ' + QS(w) + ')`';
      var forCousin = function (at) {
        return at === sameAt ? said('cousin ' + at, page0, [['0 ' + w, 'Follow the body of cousin ' + at + ' with `n` at 0. ' + same.zero]], true)
          : said('cousin ' + at, diff0, [[page0, 'Follow the body of cousin ' + at + ' with `n` at 0. ' + diff.why]], true);
      };
      return {
        spec: { word: w, cousins: cousins },
        stem: [
          P('Two cousins rewrite the body of `plural`, under the same header. Like that also can?'),
          LINES(PY.notices.slice(0, 4), 'Python: the first page'),
          FROM(2, LINES(cousins[0], 'Cousin 1: a new body, from line 2')),
          FROM(2, LINES(cousins[1], 'Cousin 2: a new body, from line 2'))
        ],
        parts: [
          part(call + ' hands back', [sameWidth([said('the first page', page0, [['0 ' + w, 'Line 3 runs only when `n` is 1. For 0, line 4 adds the "s".']], true), forCousin(1), forCousin(2)])]),
          part('Like that also can?', [[
            pick('the body that hands back the first page\'s text for every `n`', ['cousin 1', 'cousin 2', 'both cousins', 'neither cousin'], 'cousin ' + sameAt, [
              ['cousin ' + diffAt, 'Try `n` at 0 in the body of cousin ' + diffAt + '. ' + diff.why],
              ['both cousins', 'Try `n` at 0 in the body of cousin ' + diffAt + '. ' + diff.why],
              ['neither cousin', 'Try 0, 1 and 2 in the body of cousin ' + sameAt + '. Each time it hands back the first page\'s text.']]),
            pick('the other body differs when `n` is', ['0', '1', '2', '10'], '0', [['1', 'For 1, both bodies hand back "1 ' + w + '".'], ['2', 'For 2, both bodies hand back "2 ' + w + 's".'], ['10', 'For 10, both bodies hand back "10 ' + w + 's".']])
          ]]),
          part('The rest of the program', [[
            num('lines of `notice` to change for a new body of `plural`', 0, [[2, 'Lines 7 and 8 call `plural` by its header. A new body under the same header changes nothing for the caller.'], [1, 'A caller uses a function by its header. A new body under the same header changes nothing for the caller.']]),
            pick('what `notice` needs from `plural` stays the same:', ['its header', 'its body', 'its local names'], 'its header', [['its body', 'The body is what the cousins rewrote. A caller never looks inside it.'], ['its local names', 'Local names such as `text` live inside `plural` only. A caller cannot use them.']])
          ]])
        ]
      };
    }
  });

  var SUMS4 = [['2 + 3', 5], ['4 - 3', 1], ['2 * 3', 6], ['5 - 4', 1], ['1 + 1', 2], ['3 * 3', 9], ['6 - 5', 1], ['4 + 2', 6], ['7 - 3', 4], ['2 * 2', 4], ['9 - 8', 1], ['3 + 4', 7]];
  var LENS4 = ['gate', 'tap', 'lamps', 'B', 'pump', 'no', 'A', 'closed'];
  var JOINS4 = [[3, 1, false], [2, 1, true], [1, 4, false], [1, 2, true], [5, 1, false], [1, 1, true], [2, 2, false], [1, 6, true], [4, 1, false], [3, 1, true]];   // two numbers, and whether " and " stands between the two calls
  var NESTS4 = [[1, 3], [2, 1], [3, 1], [2, 3], [1, 4], [4, 1], [3, 2], [1, 1]];
  kind('B2.3.4', {
    id: 'args', q: 4, land: 2, form: 'Predict', tag: 'the arguments', keeps: 'the function `plural` of the first page', list: range(0, 60),
    make: function (r, i) {
      var w = THINGS4[(i * 3) % 10], v = THINGS4[(i * 3 + 1) % 10], sum = SUMS4[i % 12], word = LENS4[i % 8], join = JOINS4[i % 10], nest = NESTS4[i % 8];
      var len = word.length, a = join[0], b = join[1], inner = plural4(nest[1], w), outer = nest[0] === 1 ? '1 ' + inner : nest[0] + ' ' + inner + 's';
      var rows = [
        { text: 'plural(' + sum[0] + ', ' + QS(w) + ')', back: plural4(sum[1], w), wrong: [
          [sum[0] + ' ' + w + 's', 'An argument is worked out first: `' + sum[0] + '` is ' + sum[1] + '. So `n` gets ' + sum[1] + '.'],
          [flip4(sum[1], w), '`' + sum[0] + '` is ' + sum[1] + '. ' + (sum[1] === 1 ? 'When `n` is 1, line 3 hands back the word without an "s".' : 'When `n` is not 1, line 4 adds an "s".')]] },
        { text: 'plural(len(' + QS(word) + '), "letter")', back: plural4(len, 'letter'), wrong: [
          [flip4(len, 'letter'), '`len(' + QS(word) + ')` is ' + len + '. ' + (len === 1 ? 'When `n` is 1, line 3 hands back the word without an "s".' : 'When `n` is not 1, line 4 adds an "s".')],
          [word + ' letters', '`len` hands back a number: ' + QS(word) + ' has ' + many(len, 'character', 'characters') + '. That number becomes `n`.']] },
        join[2] ? { text: 'plural(' + a + ', ' + QS(w) + ') + " and " + plural(' + b + ', ' + QS(v) + ')', back: plural4(a, w) + ' and ' + plural4(b, v), wrong: [
          [plural4(a, w) + 'and' + plural4(b, v), 'The text between the two calls is `" and "`, with a space on each side of the word.'],
          [flip4(a, w) + ' and ' + plural4(b, v), 'The first call has `n` at ' + a + '.'], [plural4(a, w) + ' and ' + flip4(b, v), 'The second call has `n` at ' + b + '.']] }
          : { text: 'plural(' + a + ', ' + QS(w) + ') + plural(' + b + ', ' + QS(w) + ')', back: plural4(a, w) + plural4(b, w), wrong: [
            [plural4(a, w) + ' ' + plural4(b, w), '`+` joins two texts as they are. Neither text has a space at its end, so nothing stands between them.'],
            [plural4(a + b, w), '`+` stands between two texts here, so it joins them. No numbers are added.']] },
        { text: 'plural(' + nest[0] + ', plural(' + nest[1] + ', ' + QS(w) + '))', back: outer, wrong: [
          nest[0] !== 1 ? [nest[0] + ' ' + inner, 'The inner call hands back "' + inner + '". That text is the `word` of the outer call, and line 4 adds an "s" to it.'] : ['1 ' + inner + 's', 'In the outer call `n` is 1, so line 3 hands back "1 " and the word as it is.'],
          [plural4(nest[0], w), 'The inner call runs first. What it hands back, "' + inner + '", becomes the `word` of the outer call.'],
          [inner, 'That is what the inner call hands back. The outer call then puts its own number in front.']] }
      ];
      var blanks = sameWidth(rows.map(function (row, k) { return said('call ' + (k + 1) + ' hands back', row.back, row.wrong, true); }));
      return {
        spec: { calls: rows.map(function (row) { return row.text; }) },
        stem: [
          P('An argument can be any expression. It is worked out first, and then the call starts. What does each call of the first page\'s `plural` hand back?'),
          TABLE(['call', 'Python'], rows.map(function (row, k) { return [String(k + 1), '`' + row.text + '`']; }), '', true),
          FOLD('The function `plural`, as the first page prints it', LINES(PY.notices.slice(0, 4), 'Python'))
        ],
        parts: [part('What each call hands back', [blanks.slice(0, 2), blanks.slice(2)], { why: 'A call that stands as an argument runs first. What it hands back becomes the parameter. In Java, the length of a text is `' + QS(word) + '.length()`.' })]
      };
    }
  });


  // ---- question 5: the gecko's two tries at `notice`
  var DID4 = ['swapped two arguments', 'left out an argument', 'added an argument', 'joined a number to text', 'did not keep a result'];
  var TYPE_JOIN = 'TypeError: can only concatenate str (not "int") to str';
  var TRIES4 = [   // line: the line of `notice` that the gecko changes. stop: where Python stops, and in which function. java: what Java does with the same change
    { line: 7, text: '    what = plural("lift", lifts)', did: 0, stop: 4, deep: true, says: TYPE_JOIN, how: 'In the call of line 7 the text now comes first, so `n` gets "lift" and `word` gets the number. Line 4 then tries to join that number to text.', java: 'refuses' },
    { line: 8, text: '    period = plural("hour", hours)', did: 0, stop: 4, deep: true, says: TYPE_JOIN, how: 'In the call of line 8 the text now comes first, so `n` gets "hour" and `word` gets the number. Line 4 then tries to join that number to text.', java: 'refuses' },
    { line: 7, text: '    what = plural(lifts)', did: 1, stop: 7, says: 'TypeError: plural() missing 1 required positional argument: \'word\'', how: '`plural` has two parameters, and the call of line 7 gives it one argument. The call cannot start.', java: 'refuses' },
    { line: 8, text: '    period = plural(hours)', did: 1, stop: 8, says: 'TypeError: plural() missing 1 required positional argument: \'word\'', how: '`plural` has two parameters, and the call of line 8 gives it one argument. The call cannot start.', java: 'refuses' },
    { line: 7, text: '    what = plural(lifts, "lift", "s")', did: 2, stop: 7, says: 'TypeError: plural() takes 2 positional arguments but 3 were given', how: '`plural` has two parameters, and the call of line 7 gives it three arguments. The call cannot start.', java: 'refuses' },
    { line: 8, text: '    period = plural(hours, "hour", "s")', did: 2, stop: 8, says: 'TypeError: plural() takes 2 positional arguments but 3 were given', how: '`plural` has two parameters, and the call of line 8 gives it three arguments. The call cannot start.', java: 'refuses' },
    { line: 9, text: '    return what + " closed for " + hours', did: 3, stop: 9, says: TYPE_JOIN, how: 'Line 9 now ends with `hours`, which holds a number. Python does not join a number to text with `+`.', java: 'joins' },
    { line: 9, text: '    return lifts + " closed for " + period', did: 3, stop: 9, says: 'TypeError: unsupported operand type(s) for +: \'int\' and \'str\'', how: 'Line 9 now starts with `lifts`, which holds a number. Python does not join a number to text with `+`.', java: 'joins' },
    { line: 7, text: '    plural(lifts, "lift")', did: 4, stop: 9, says: 'NameError: name \'what\' is not defined', how: 'Line 7 still calls `plural`, but nothing keeps what the call hands back. The name `what` never gets a value, and line 9 needs it.', java: 'refuses' },
    { line: 8, text: '    plural(hours, "hour")', did: 4, stop: 9, says: 'NameError: name \'period\' is not defined', how: 'Line 8 still calls `plural`, but nothing keeps what the call hands back. The name `period` never gets a value, and line 9 needs it.', java: 'refuses' }
  ];
  var ENDS4 = [[[4, 6], [1, 3]], [[1, 5], [2, 8]]];   // the two calls at the end of the program: not the calls of the page
  var TRIES4_LIST = [];
  TRIES4.forEach(function (t, i) { [0, 1].forEach(function (second) { [0, 1].forEach(function (ends) { TRIES4_LIST.push([i, second, ends]); }); }); });
  var IN4 = ['the function plural', 'the function notice', 'the main program'];
  kind('B2.3.4', {
    id: 'tries', q: 5, land: 2, form: 'Sabo', tag: 'one line of `notice`, in two tries', keeps: 'the program of the first page, with two other calls', bug: true, list: TRIES4_LIST,
    make: function (r, item) {
      var t = TRIES4[item[0]], shows = item[1] === 1, ends = ENDS4[item[2]], a = ends[0], b = ends[1];
      var lines = PY.notices.slice();
      lines[10] = 'print(notice(' + a[0] + ', ' + a[1] + '))';
      lines[11] = 'print(notice(' + b[0] + ', ' + b[1] + '))';
      var mended = lines.slice();
      lines[t.line - 1] = t.text;
      var trace = ['Traceback (most recent call last):', '  File "notices.py", line 11, in <module>', '  File "notices.py", line ' + (t.deep ? t.line : t.stop) + ', in notice'].concat(t.deep ? ['  File "notices.py", line 4, in plural'] : [], [t.says]);
      var second = shows ? '    print(what + " closed for " + period)' : '    what + " closed for " + period', first = notice4(a[0], a[1]);
      var printed2 = shows ? [first, 'None', notice4(b[0], b[1]), 'None'] : ['None', 'None'];
      var texts = sameWidth([
        said('the first line', printed2[0], [shows ? ['None', 'Line 9 prints the notice while the call still runs. The `None` comes after it, from line 11.'] : [first, 'Line 9 works the text out, but no `return` hands it back. Line 11 prints what the call hands back: `None`.']], true),
        said('the last line', 'None', [[notice4(b[0], b[1]), shows ? 'Line 9 prints that notice inside the call. Then line 12 prints what the call hands back: `None`.' : 'Line 9 works the text out, but no `return` hands it back. Line 12 prints `None`.']], true)
      ]);
      return {
        spec: { lines: lines, trace: trace, second: second },
        stem: [
          P('The gecko has two tries at the Python program of the first page. The program now ends with two other calls. **Try 1.** The gecko changes one line of `notice`.'),
          LINES(lines, 'Python, after try 1'),
          P('Python stops, and says this. The lines of code that Python also shows are left out.'),
          SCREEN(trace),
          P('**Try 2.** The gecko puts that line right. Then it changes line 9 to `' + second.trim() + '`. Now the program runs to its end.')
        ],
        parts: [
          part('Try 1', [
            [num('Python stopped in line', t.stop, [t.stop !== t.line ? [t.line, 'That is the line that the gecko changed. Python stops where it cannot go on: read the last line that it names.'] : null, [11, 'Line 11 is where the trouble starts. Python names the lines from the outside in: the last one named is where it stopped.']]),
              pick('that line is inside', IN4, IN4[t.deep ? 0 : 1], [[IN4[2], 'The last line that Python names ends with the name of the function it was in.'], [IN4[t.deep ? 1 : 0], 'The last line that Python names ends with the name of the function it was in.']])],
            [num('the line that the gecko changed', t.line, [t.stop !== t.line ? [t.stop, 'Python stopped there, but that line is as the first page prints it. Compare lines 7 to 9 with the first page.'] : null]),
              pick('there, the gecko', DID4, DID4[t.did], DID4.map(function (d) { return [d, 'Compare line ' + t.line + ' with the first page. ' + t.how]; }))]
          ], { why: t.how + (t.java === 'joins' ? ' Java does join a number to text with `+`, so in Java this try compiles and prints a wrong notice.' : ' Java refuses this try before the program starts.') }),
          part('Try 2', [[num('lines that the program prints', printed2.length, shows ? [[2, 'Each call prints its notice in line 9. Then the main line prints what the call hands back. That is two lines for each call.']] : [[0, 'Lines 11 and 12 still print. Each prints what its call hands back.'], [4, 'Line 9 has no `print` now. Only lines 11 and 12 print.']])], texts],
            { why: 'A function that ends without `return` hands back `None`.' + (shows ? ' Here line 9 prints the notice itself, so each call shows two lines.' : '') + ' Java refuses this try: a method with the header `static String notice(...)` must hand back a text.' })
        ]
      };
    }
  });

  // ---- question 6: a third parameter
  var THIRD4 = [
    { name: 'block', front: true, says: 'The office wants the block in front', values: [23, 31, 47, 52, 68, 105], want: function (v, n) { return 'Blk ' + v + ': ' + n; }, arg: function (v) { return String(v); }, other: function (v) { return QS('Blk ' + v); },
      gaps: ['"Blk " + str(block) + ": "', '"Blk " + block + ": "', '"Blk block: "', '"Blk" + str(block) + ":"'],
      hints: ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Inside the quotes, block is just five letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one after "Blk", and one after the colon.'], java: '"Blk " + block + ": "' },
    { name: 'block', front: false, says: 'The office wants the block at the end', values: [23, 31, 47, 52, 68, 105], want: function (v, n) { return n + ' at Blk ' + v; }, arg: function (v) { return String(v); }, other: function (v) { return QS('Blk ' + v); },
      gaps: ['" at Blk " + str(block)', '" at Blk " + block', '" at Blk block"', '"at Blk" + str(block)'],
      hints: ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Inside the quotes, block is just five letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one before "at", one after it, and one after "Blk".'], java: '" at Blk " + block' },
    { name: 'day', front: false, says: 'The office wants the day at the end', values: ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'], want: function (v, n) { return n + ' on ' + v; }, arg: function (v) { return QS(v); }, other: function (v) { return v; },
      gaps: ['" on " + day', '" on day"', '"on" + day', '" on " + "day"'],
      hints: ['', 'Inside the quotes, day is just three letters. The name must stand outside the quotes.', 'Count the spaces in the notice: one before "on" and one after it.', '`"day"` in quotes is the word day itself, not the value of the parameter.'], java: '" on " + day' },
    { name: 'day', front: true, says: 'The office wants the day in front', values: ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'], want: function (v, n) { return v + ': ' + n; }, arg: function (v) { return QS(v); }, other: function (v) { return v; },
      gaps: ['day + ": "', '"day: "', 'day + ":"', '"day" + ": "'],
      hints: ['', 'Inside the quotes, day is just three letters. The name must stand outside the quotes.', 'The notice has a space after the colon.', '`"day"` in quotes is the word day itself, not the value of the parameter.'], java: 'day + ": "' }
  ];
  var PAIRS4 = [[4, 6], [1, 3], [2, 8], [1, 5], [3, 2], [5, 1], [6, 4], [2, 12], [1, 4], [4, 1]];   // lifts and hours: not a call of the page
  var THIRD4_LIST = [];
  THIRD4.forEach(function (t, ti) { PAIRS4.forEach(function (pair, pi) { THIRD4_LIST.push([ti, (pi + ti) % t.values.length, pi]); }); });
  kind('B2.3.4', {
    id: 'third', q: 6, land: 2, form: 'Zhng it', tag: 'a third parameter', keeps: 'the two functions of the first page', list: THIRD4_LIST,
    make: function (r, item) {
      var t = THIRD4[item[0]], v = t.values[item[1]], l = PAIRS4[item[2]][0], h = PAIRS4[item[2]][1], p = t.name, want = t.want(v, notice4(l, h));
      var heads = ['def notice(' + p + ', lifts, hours):', 'def notice(lifts, hours, ' + p + '):', 'def notice(lifts, ' + p + ', hours):', 'def notice(' + p + '):'], head = heads[t.front ? 0 : 1];
      var calls = ['notice(' + t.arg(v) + ', ' + l + ', ' + h + ')', 'notice(' + l + ', ' + h + ', ' + t.arg(v) + ')', 'notice(' + l + ', ' + t.arg(v) + ', ' + h + ')', 'notice(' + (t.front ? t.other(v) + ', ' + l + ', ' + h : l + ', ' + h + ', ' + t.other(v)) + ')'], call = calls[t.front ? 0 : 1];
      var last = t.front ? '    return ___ + what + " closed for " + period' : '    return what + " closed for " + period + ___';
      var where = t.front ? 'in front of the other two' : 'after the other two', jtype = (p === 'block' ? 'int ' : 'String ') + p;
      var order = 'The arguments go to the parameters by position. The new header starts `' + head.slice(0, -1) + '`.';
      return {
        spec: { name: p, front: t.front, want: want, heads: heads, last: last, gaps: t.gaps, calls: calls },
        stem: [
          P(t.says + ': `' + want + '`. Zhng `notice` with a third parameter, `' + p + '`, ' + where + '. Lines 7 and 8 stay as they are.'),
          P('Line 9 of the new `notice` is `' + last.trim() + '`, with a gap to fill.'),
          FOLD(FIRST4, LINES(FUNCS4, 'Python'))
        ],
        parts: [
          part('The new function', [
            [pick('the new header', heads, head, [[heads[t.front ? 1 : 0], 'The new parameter goes ' + where + '.'], [heads[2], 'The new parameter goes ' + where + '.'], [heads[3], '`notice` still needs `lifts` and `hours`. The new parameter is a third one.']])],
            [pick('the gap in the last line', t.gaps, t.gaps[0], t.gaps.slice(1).map(function (g, k) { return [g, t.hints[k + 1]]; }))]
          ], { why: 'In Java the header names the types as well: `static String notice(' + (t.front ? jtype + ', int lifts, int hours' : 'int lifts, int hours, ' + jtype) + ')`. ' + (p === 'block' ? 'And `+` joins a number to text without `str( )`: the gap is `' + t.java + '`.' : 'The gap is the same as in Python.') }),
          part('Use it', [[
            pick('the call for the notice above', calls, call, [[calls[t.front ? 1 : 0], order], [calls[2], order], [calls[3], p === 'day' ? 'Without quotes, ' + v + ' is a name. No name ' + v + ' has a value, so Python stops with a `NameError`.' : 'The last line already puts "Blk" in front of the number. The argument is the number alone.']]),
            num('lines of `plural` that change', 0, [[1, '`plural` is called as before, by lines 7 and 8. Nothing in it changes.'], [2, '`plural` is called as before, by lines 7 and 8. Nothing in it changes.']])
          ]])
        ]
      };
    }
  });

  // ---- question 7: other ends for the program
  var TARGETS4 = [[1, 3], [1, 4], [1, 6], [4, 1], [5, 1], [6, 1], [2, 3], [3, 2], [2, 6], [4, 2], [1, 8], [3, 4]];   // lifts and hours of the notice that is wanted: not a call of the page
  var VERDICTS4 = ['the right notice', 'a wrong notice', 'it stops'];
  var ENDS4_ROWS = {   // each gives the last lines of the program for a notice of L lifts and H hours, with its verdict (0 right, 1 wrong, 2 stops) and the reason
    r1: function (L, H) { var d = H - L; return { lines: ['x = ' + L, 'print(notice(x, x' + (d > 0 ? ' + ' + d : d < 0 ? ' - ' + (-d) : '') + '))'], v: 0, why: '`x` is ' + L + (d ? ', and `x' + (d > 0 ? ' + ' + d : ' - ' + (-d)) + '` is worked out first: ' + H : '') + '. The call is `notice(' + L + ', ' + H + ')`.' }; },
    r2: function (L, H) { return { lines: ['print(notice(int("' + L + '"), ' + H + '))'], v: 0, why: '`int("' + L + '")` is the number ' + L + '. It is worked out before the call starts.' }; },
    r3: function (L, H) { return { lines: ['hours = ' + H, 'lifts = ' + L, 'print(notice(lifts, hours))'], v: 0, why: 'The order in which the two names get their values does not matter. The call passes `lifts` first and `hours` second.' }; },
    r4: function (L, H) { return H < 2 ? null : { lines: ['print(notice(' + L + ', 1 + ' + (H - 1) + '))'], v: 0, why: '`1 + ' + (H - 1) + '` is worked out first: ' + H + '.' }; },
    w1: function (L, H) { return L === H ? null : { lines: ['lifts = ' + L, 'hours = ' + H, 'print(notice(hours, lifts))'], v: 1, why: 'Arguments go by position, not by name. The value of `hours`, ' + H + ', lands in the parameter `lifts`.' }; },
    w2: function (L, H) { return L === H ? null : { lines: ['print(notice(' + H + ', ' + L + '))'], v: 1, why: 'The first argument goes to `lifts`. This call says ' + many(H, 'lift', 'lifts') + '.' }; },
    w3: function (L, H) { return L === H ? null : { lines: ['x = ' + L, 'print(notice(x, x))'], v: 1, why: 'Both arguments are ' + L + ', so the notice says ' + many(L, 'hour', 'hours') + '.' }; },
    x1: function (L, H) { return { text: true, lines: ['print(notice("' + L + '", ' + H + '))'], v: L === 1 ? 1 : 0, why: L === 1 ? 'In Python, `"1" == 1` is false: a text is never equal to a number. So line 4 runs, and the notice says "1 lifts".' : '`"' + L + '" == 1` is false, so line 4 runs: `str("' + L + '")` is "' + L + '", and the notice comes out right. With "1" it would not.' }; },
    x2: function (L, H) { return { text: true, lines: ['print(notice(' + L + ', "' + H + '"))'], v: H === 1 ? 1 : 0, why: H === 1 ? 'In Python, `"1" == 1` is false: a text is never equal to a number. So line 4 runs, and the notice says "1 hours".' : '`"' + H + '" == 1` is false, so line 4 runs: `str("' + H + '")` is "' + H + '", and the notice comes out right. With "1" it would not.' }; },
    s1: function (L) { return { lines: ['print(notice(' + L + '))'], v: 2, why: '`notice` has two parameters, and this call gives one argument. Python stops with a `TypeError`.' }; },
    s2: function (L, H) { return { lines: ['print(notice(' + L + ', ' + H + ', "hours"))'], v: 2, why: '`notice` has two parameters, and this call gives three arguments. Python stops with a `TypeError`.' }; },
    s3: function () { return { lines: ['print(notice(lifts, hours))'], v: 2, why: 'The names `lifts` and `hours` exist only inside `notice`. The main program gave them no value, so Python stops with a `NameError`.' }; }
  };
  kind('B2.3.4', {
    id: 'ends', q: 7, land: 2, form: 'Can or not?', tag: 'the call', keeps: 'the two functions of the first page', of: 60,
    make: function (r) {
      var target = r.pick(TARGETS4), L = target[0], H = target[1], make = function (key) { return ENDS4_ROWS[key](L, H); };
      var usable = function (keys) { return r.shuffle(keys).map(make).filter(function (x) { return x; }); };
      var rights = usable(['r1', 'r2', 'r3', 'r4']), wrongs = usable(['w1', 'w2', 'w3']), stops = usable(['s1', 's2', 's3']), text = make(r.pick(['x1', 'x2']));
      var rest = r.shuffle(rights.slice(1).concat(wrongs.slice(1), stops.slice(1)));
      var rows = r.shuffle([text, rights[0], wrongs[0], stops[0], rest[0]]), at = rows.indexOf(text) + 1;
      var names = rows.map(function (x, n) { return 'row ' + (n + 1); });
      var picks = rows.map(function (x, n) { return pick('row ' + (n + 1), VERDICTS4, VERDICTS4[x.v], VERDICTS4.map(function (v) { return [v, 'Row ' + (n + 1) + '. ' + x.why]; })); });
      return {
        spec: { target: target, rows: rows.map(function (x) { return x.lines; }) },
        stem: [
          P('The notice must say `' + notice4(L, H) + '`. Each row is another end for the Python program of the first page, in place of its last two lines. What does the program do with each end?'),
          TABLE(['row', 'the last lines of the program'], rows.map(function (x, n) { return [String(n + 1), x.lines.map(function (line) { return '`' + line + '`'; }).join('\n')]; }), '', true),
          FOLD(FIRST4, LINES(FUNCS4, 'Python'))
        ],
        parts: [
          part('Can or not?', [picks.slice(0, 3), picks.slice(3)]),
          part('A number that arrives as text', [[
            pick('the row where a number arrives as text', names, 'row ' + at, names.map(function (n) { return [n, 'Look for a number inside quotes. In row ' + at + ', an argument of `notice` is a text.']; })),
            pick('in Python, the test `"1" == 1`', ['is true', 'is false', 'stops the program'], 'is false', [['is true', 'A text is never equal to a number in Python, even when it shows the same digit.'], ['stops the program', 'Python can compare a text with a number by `==`. The answer is always false.']])
          ]], { why: 'This is how the office\'s notice went wrong: the number came from a form, as text. In Java, a call with too few arguments, or with text where a number is expected, does not compile.' })
        ]
      };
    }
  });

  // ---- question 8: three more lines
  var SCOPE4 = [   // a name gets a value in line 13, and line 15 prints a name. inside: the value that the name has inside the last call
    ['hours', '9', 'hours'], ['lifts', '9', 'lifts'], ['n', '9', 'n'], ['what', '"3 gates"', 'what'], ['period', '"a week"', 'period'], ['word', '"gate"', 'word'],
    ['hours', '9', 'period'], ['lifts', '9', 'what'], ['what', '"3 gates"', 'period'], ['period', '"a week"', 'what'], ['n', '9', 'word'], ['word', '"gate"', 'n'], ['hours', '9', 'lifts'], ['lifts', '9', 'hours']
  ];
  var SCOPE4_LIST = [];
  SCOPE4.forEach(function (s, i) { [[4, 6], [1, 3], [2, 8]].forEach(function (c, k) { SCOPE4_LIST.push([i, c]); }); });
  var KNOWN4 = { hours: 'a parameter of `notice`', lifts: 'a parameter of `notice`', n: 'a parameter of `plural`', word: 'a parameter of `plural`', what: 'a local name of `notice`', period: 'a local name of `notice`' };
  kind('B2.3.4', {
    id: 'scope', q: 8, land: 2, form: 'Why like that?', tag: 'three lines after the program', keeps: 'the program of the first page', list: SCOPE4_LIST,
    make: function (r, item) {
      var s = SCOPE4[item[0]], set = s[0], value = s[1], show = s[2], a = item[1][0], b = item[1][1], out = value.replace(/"/g, ''), same = set === show;
      var inside = { hours: String(b), lifts: String(a), n: String(b), word: 'hour', what: plural4(a, 'lift'), period: plural4(b, 'hour') };
      var bent = { hours: notice4(a, 9), lifts: notice4(9, b), n: plural4(9, 'lift') + ' closed for ' + plural4(9, 'hour'), what: '3 gates closed for ' + plural4(b, 'hour'), period: plural4(a, 'lift') + ' closed for a week', word: plural4(a, 'gate') + ' closed for ' + plural4(b, 'gate') }[set];
      var three = [set + ' = ' + value, 'print(notice(' + a + ', ' + b + '))', 'print(' + show + ')'];
      var options = same ? ['prints ' + out, 'prints ' + inside[show], 'stops'] : ['prints ' + inside[show], 'prints ' + out, 'stops'];
      var gone = 'Inside the functions, `' + show + '` is ' + KNOWN4[show] + '. It lives only while a call runs.';
      var traps = same ? [[options[1], gone + ' The `' + show + '` of line 13 is another name, in the main program, and no call changes it.'], [options[2], 'Line 13 gives `' + show + '` a value in the main program. Line 15 prints that value.']]
        : [[options[0], gone + ' The main program has no name `' + show + '`.'], [options[1], 'That is the value of `' + set + '`. Line 15 asks for `' + show + '`, and the main program has no such name.']];
      return {
        spec: { lines: three },
        stem: [
          P('Three more lines are added at the end of the Python program of the first page.'),
          FROM(13, LINES(three, 'Python: lines 13 to 15')),
          FOLD('The program, as the first page prints it', LINES(PY.notices, 'Python: lines 1 to 12'))
        ],
        parts: [
          part('Line 14', [[said('it prints', notice4(a, b), [[bent, 'Inside the functions, `' + set + '` is ' + KNOWN4[set] + ', and every call gives it a value of its own. The value of line 13 stays outside.']])]]),
          part('Line 15', [[pick('at line 15, the program', options, options[same ? 0 : 2], traps)]], same ? null : { why: 'Python stops at line 15 with a `NameError`: the main program has no name `' + show + '`.' }),
          part('Why?', [[pick('a name that gets its value inside a function', ['is local to that function', 'is known in the whole program', 'replaces an outside name for good'], 'is local to that function', [['is known in the whole program', 'A parameter, or a name that is given a value inside a function, lives only while a call of that function runs.'], ['replaces an outside name for good', 'An outside name and a local name can be spelt the same. They are still two names, and each keeps its own value.']])]],
            { why: same ? 'In Java too, each method has its own names: a parameter called `' + show + '` is not a `' + show + '` of the main method.' : 'In Java, a name declared inside a method is unknown outside it as well. There, a line such as line 15 does not compile.' })
        ]
      };
    }
  });

  // ---- question 9: headers in Java
  var HEADS4 = [   // what goes in and comes back, and the Java types in the order of the gaps
    { py: 'def seconds(minutes):', says: 'number in, number back', java: 'static ___ seconds(___ minutes) {', types: ['int', 'int'] },
    { py: 'def greet(name):', says: 'text in, text back', java: 'static ___ greet(___ name) {', types: ['String', 'String'] },
    { py: 'def stamp(text):', says: 'text in, nothing back', java: 'static ___ stamp(___ text) {', types: ['void', 'String'] },
    { py: 'def ring(times):', says: 'number in, nothing back', java: 'static ___ ring(___ times) {', types: ['void', 'int'] },
    { py: 'def sign(block):', says: 'number in, text back', java: 'static ___ sign(___ block) {', types: ['String', 'int'] },
    { py: 'def area(width, depth):', says: 'two numbers in, number back', java: 'static ___ area(___ width, ___ depth) {', types: ['int', 'int', 'int'] },
    { py: 'def repeat(text, times):', says: 'text and number in, text back', java: 'static ___ repeat(___ text, ___ times) {', types: ['String', 'String', 'int'] },
    { py: 'def length(text):', says: 'text in, number back', java: 'static ___ length(___ text) {', types: ['int', 'String'] },
    { py: 'def full(items):', says: 'number in, true or false back', java: 'static ___ full(___ items) {', types: ['boolean', 'int'] },
    { py: 'def remind(day, hour):', says: 'text and number in, nothing back', java: 'static ___ remind(___ day, ___ hour) {', types: ['void', 'String', 'int'] }
  ];
  var TYPES4 = ['int', 'String', 'boolean', 'void'];
  var TYPE_OF = { int: 'a whole number: `int`', String: 'text: `String`', boolean: 'true or false: `boolean`', void: 'nothing: `void`' };
  kind('B2.3.4', {
    id: 'java', q: 9, land: 3, form: 'Translate', tag: 'the language', keeps: 'what a Java header must say', of: 60,
    make: function (r) {
      var rows, ok = false;
      while (!ok) {
        rows = r.sample(HEADS4, 3);
        ok = rows.map(function (x) { return x.types[0]; }).filter(function (x, i, all) { return all.indexOf(x) === i; }).length >= 2;
      }
      var marks = rows.map(function (x, n) {
        return x.types.map(function (type, g) {
          var back = g === 0, label = 'header ' + (n + 1) + ': ' + (back ? 'the first gap' : g === 1 ? 'the second gap' : 'the third gap');
          var hint = back ? 'The first gap is the type of what comes back. Here that is ' + TYPE_OF[type] + '.' : 'This gap is the type of the parameter `' + x.java.split('___ ')[g + 1].replace(/[,)].*$/, '') + '`. It takes ' + TYPE_OF[type] + '.';
          return pick(label, TYPES4, type, TYPES4.map(function (o) { return [o, o === 'void' && !back ? 'A parameter always holds a value, so its type cannot be `void`. ' + hint : hint]; }));
        });
      });
      return {
        spec: { rows: rows.map(function (x) { return { py: x.py, says: x.says, java: x.java }; }) },
        stem: [
          P('Write each Python header in Java. Every number here is a whole number.'),
          TABLE(['header', 'Python', 'what goes in and comes back', 'Java, with gaps'], rows.map(function (x, n) { return [String(n + 1), '`' + x.py + '`', x.says, '`' + x.java + '`']; }), '', true)
        ],
        parts: [part('Fill each gap', marks, { why: 'A Java header says what Python leaves out: the type of what comes back, and the type of each parameter. `void` means that nothing comes back.' })]
      };
    }
  });


  // ---- question 10: from the text back to the call
  var DRY4 = ['def dry(first, last):', '    text = "No water at Blk " + str(first)', '    if ___:', '        return text', '    return text + ___'];   // as the page prints it, with its two gaps
  var DRY4_GAPS = [
    ['first == last', 'first = last', 'first != last', 'first < last'],
    ['" to " + str(last)', '" to " + last', '"to" + str(last)', '" to " + str(first)']
  ];
  var DRY4_HINTS = [
    ['', 'One `=` gives a name a value. The test for "equal" is `==`.', 'With `!=`, the short text would go to two blocks that differ. It belongs to the call where both numbers are the same.', 'With `<`, a call with the same number twice would get the long text.'],
    ['', 'Python does not join a number to text with `+`. The number needs `str( )`.', 'Count the spaces: the notice has one before "to" and one after it.', 'The notice ends with the last block, not with the first one again.']
  ];
  var DRY4_LIST = [];
  [23, 31, 47, 52, 68, 105].forEach(function (x, i) { [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(function (d, k) {
    DRY4_LIST.push([x, x + [2, 4, 6, 3, 5][(i + k) % 5], [41, 38, 60, 19, 77, 90, 15, 84, 33, 58][k] + i, d, [7, 9, 4, 8, 6, 3, 5, 2, 30, 20][(k + i) % 10]]);
  }); });
  kind('B2.3.4', {
    id: 'back', q: 10, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the function `dry`, with its two gaps', list: DRY4_LIST,
    make: function (r, item) {
      var x = item[0], y = item[1], p = item[2], q = p - item[3], n = item[4], far = n < 10 ? n * 11 : n * 101;
      var text = function (a, b) { return 'No water at Blk ' + a + (a === b ? '' : ' to ' + b); };
      var back = 'No water at Blk ' + p + ' to ' + q, never = 'No water at Blk ' + n + ' to ' + n;
      var calls = ['dry(' + n + ', ' + n + ')', 'dry(' + n + ', ' + far + ')', 'dry(' + far + ', ' + n + ')', 'no such call'];
      return {
        spec: { lines: DRY4, gaps: DRY4_GAPS, rows: [['dry(' + x + ', ' + x + ')', text(x, x)], ['dry(' + x + ', ' + y + ')', text(x, y)]], back: back, never: never, calls: calls },
        stem: [
          P('A pipe is mended, and some blocks have no water. The Python function `dry` makes the notice. It has two gaps.'),
          LINES(DRY4, 'Python, with two gaps'),
          TABLE(['the call', 'must hand back'], [['`dry(' + x + ', ' + x + ')`', '`' + text(x, x) + '`'], ['`dry(' + x + ', ' + y + ')`', '`' + text(x, y) + '`']], '', true)
        ],
        parts: [
          part('Fill the two gaps', [0, 1].map(function (g) { return [pick(g ? 'the second gap, in line 5' : 'the first gap, in line 3', DRY4_GAPS[g], DRY4_GAPS[g][0], DRY4_GAPS[g].slice(1).map(function (o, k) { return [o, DRY4_HINTS[g][k + 1]]; }))]; }),
            { why: 'In Java, the second gap needs no `str( )`: `" to " + last` joins the number to the text.' }),
          part('Gostan: from the text back to the call', [
            [num('one call handed back `' + back + '`: `first` was', p, [[q, 'The text starts with the first argument: Blk ' + p + '.']]), num('and `last` was', q, [[p, 'The text ends with the last argument: ' + q + '.']])],
            [pick('does `dry` check the order of its two numbers?', ['yes', 'no'], 'no', [['yes', 'The call `dry(' + p + ', ' + q + ')` handed back "' + p + ' to ' + q + '", from the higher number to the lower. Nothing in `dry` compares which is higher.']]),
              pick('a call with two whole numbers that hands back `' + never + '`', calls, calls[3], [[calls[0], 'When the two numbers are the same, line 4 hands back the short text: "' + text(n, n) + '".'], [calls[1], 'That call hands back "' + text(n, far) + '".'], [calls[2], 'That call hands back "' + text(far, n) + '".']])]
          ])
        ]
      };
    }
  });

  // ---- question 11: the gecko rewrites the body of `post`
  var BOARD4 = ['bulky items', 'block party', 'repainting', 'pest control', 'grass cutting', 'fire drill', 'roof works', 'car park closed'];   // not the notices of the page
  var LOOP4 = ['    for text in notices:', '        print(text)'];
  var GECKO4 = [   // a new body for `post`. after(k, c): the lines printed by c calls on a board of k notices, and the length of the board at the end
    { body: ['    while len(notices) > 0:', '        print(notices.pop(0))'], changes: true, after: function (k) { return [k, 0]; }, how: '`pop(0)` takes each notice off the list as it is printed. After the first call the list is empty, so the later calls print nothing.' },
    { body: ['    print(notices.pop(0))'], changes: true, after: function (k, c) { return [c, k - c]; }, how: 'Each call takes one notice off the front of the list and prints it.' },
    { body: LOOP4.concat(['    notices.append("end")']), changes: true, after: function (k, c) { return [c * k + c * (c - 1) / 2, k + c]; }, how: 'Each call prints the whole list and then adds one item to it. The next call finds a longer list.' },
    { body: LOOP4.concat(['    notices = []']), changes: false, after: function (k, c) { return [c * k, k]; }, how: 'The line `notices = []` gives the local name `notices` a new, empty list. The list that `board` names is not touched, so every call prints it all.' },
    { body: LOOP4.concat(['    notices.clear()']), changes: true, after: function (k) { return [k, 0]; }, how: '`clear()` empties the list itself. After the first call the list has no items, so the later calls print nothing.' },
    { body: LOOP4.concat(['    notices.pop()']), changes: true, after: function (k, c) { return [c * k - c * (c - 1) / 2, k - c]; }, how: 'Each call prints the whole list and then takes its last item off. The next call finds a shorter list.' }
  ];
  var ALIAS4_LIST = [];
  GECKO4.forEach(function (g, i) { [[3, 2], [4, 2], [3, 3], [4, 3], [5, 2]].forEach(function (kc) { ALIAS4_LIST.push([i, kc[0], kc[1]]); }); });
  var SAME_LIST4 = ['another name for the same list', 'a new list with the same items'];
  kind('B2.3.4', {
    id: 'alias', q: 11, land: 3, form: 'Sabo', tag: 'the body', keeps: 'the function `post` and its calls', bug: true, list: ALIAS4_LIST,
    make: function (r, item) {
      var g = GECKO4[item[0]], k = item[1], c = item[2], board = r.sample(BOARD4, k), after = g.after(k, c), all = c * k;
      var lines = PY.post.slice(0, 4).concat(['board = [' + board.map(QS).join(', ') + ']'], range(0, c).map(function () { return 'post(board)'; }));
      var gecko = [lines[0]].concat(g.body, lines.slice(3));
      return {
        spec: { lines: lines, gecko: gecko },
        stem: [
          P('`post` prints every notice on the board. The board holds ' + k + ' notices, and this Python program calls `post` ' + (c === 2 ? 'twice' : 'three times') + '.'),
          LINES(lines, 'Python'),
          P('The gecko changes the body of `post`. The rest of the program stays the same.'),
          LINES(gecko, 'Python, after the gecko', g.body.map(function (line, i) { return line === LOOP4[i] ? 0 : i + 2; }).filter(function (n) { return n; }))
        ],
        parts: [
          part('The first program', [[num('lines it prints', all, [[k, 'Each of the ' + c + ' calls prints all ' + k + ' notices.'], [c, 'Each call prints every notice on the board: ' + k + ' lines for each call.']])]]),
          part('After the gecko', [[
            num('lines printed in all', after[0], [after[0] !== all ? [all, 'The gecko\'s body changes the list itself, and `board` names that same list. The next call finds it changed.'] : [k, g.how]]),
            num('at the end, `len(board)` is', after[1], [after[1] !== k ? [k, 'A call does not copy a list. What the body does to `notices`, it does to the list that `board` names.'] : [0, g.how]])
          ]], { why: g.how }),
          part('One list or two?', [[
            pick('when a call starts, `notices` is', SAME_LIST4, SAME_LIST4[0], [[SAME_LIST4[1], 'A call does not copy a list. The parameter is a second name for the list that the caller passes.']]),
            pick('this body changes the list that `board` names', ['yes', 'no'], g.changes ? 'yes' : 'no', [[g.changes ? 'no' : 'yes', g.how]])
          ]], { why: 'It is the same in Java with an `ArrayList`: a call passes the list itself, not a copy of it.' })
        ]
      };
    }
  });

  // ---- question 12: typed out, or one function
  var BLOCKS4 = [[21, 25, 29], [33, 35, 37, 39], [102, 104, 106], [8, 9, 10, 11], [51, 53, 55]];   // not the blocks of the page
  var ESTATES4 = [9, 11, 18, 22, 26], WORDINGS4 = ['Shut the windows.', 'Keep windows closed.', 'Stay indoors.'], FILES4 = ['fogging', 'estate', 'office'];
  var ONCE4_LIST = [];
  BLOCKS4.forEach(function (b, i) { [0, 1, 2, 3, 4, 5].forEach(function (k) { ONCE4_LIST.push([i, (i + k) % 5, k % 3, (i + k) % 3]); }); });
  kind('B2.3.4', {
    id: 'once', q: 12, land: 3, form: 'Compare', tag: 'the program', keeps: 'programs A and B, with other blocks', list: ONCE4_LIST,
    make: function (r, item) {
      var blocks = BLOCKS4[item[0]], m = ESTATES4[item[1]], wording = WORDINGS4[item[2]], file = FILES4[item[3]], k = blocks.length, b0 = blocks[0];
      var a = blocks.map(function (n) { return 'print("Fogging at Blk ' + n + '. Close windows.")'; });
      var b = PY.fog_once.slice();
      b[4] = 'for block in [' + blocks.join(', ') + ']:';
      var firsts = ['from ' + file + ' import fog', 'import fog from ' + file, 'from fog import ' + file, 'import ' + file + '.fog'];
      var calls = [file + '.fog(' + b0 + ')', 'fog(' + b0 + ')', file + '(' + b0 + ')', 'fog.' + file + '(' + b0 + ')'];
      return {
        spec: { blocks: blocks, estate: m, file: file, a: a, b: b, firsts: firsts, calls: calls },
        stem: [
          P('Before fogging, a notice goes up at every block. Programs A and B print the same ' + k + ' notices.'),
          LINES(a, 'Python: program A'),
          LINES(b, 'Python: program B')
        ],
        parts: [
          part('"Close windows." must become "' + wording + '"', [[
            num('lines to change in A', k, [[1, 'Program A types the words out in every one of its ' + k + ' lines.']]),
            num('lines to change in B', 1, [[k, 'In B the words stand once, in line 3. Every notice is made by that one line.']])
          ]]),
          part('Now the whole estate: ' + m + ' blocks', [[
            num('`print` lines in A', m, [[k, 'A needs one `print` line for each block: ' + m + ' now.']]),
            num('`print` lines in B', 1, [[m, 'B has one `print` line, inside the loop. The loop runs it once for each block.']]),
            num('numbers in the list of B', m, [[k, 'The list in line 5 names every block: ' + m + ' numbers now.'], [1, 'The list in line 5 names every block: ' + m + ' numbers now.']])
          ]]),
          part('`fog` moves to a file of its own, `' + file + '.py`', [[
            pick('a first line after which `fog(' + b0 + ')` works', firsts, firsts[0], [[firsts[1], 'Python puts the file first: `from`, the file, `import`, the name.'], [firsts[2], 'The file is `' + file + '.py`, and the name to take from it is `fog`.'], [firsts[3], 'That form is for a file inside a folder. Here `fog` is a function inside the file.']]),
            pick('after the first line `import ' + file + '`, the call is', calls, calls[0], [[calls[1], '`import ' + file + '` brings in the file under its own name. Its function is reached through that name, with a dot.'], [calls[2], '`' + file + '` is the file. The function inside it is `fog`.'], [calls[3], 'The file comes first, then the dot, then the function.']])
          ]], { why: 'A file of functions is a module. One copy of `fog` then serves every program that imports it. In Java, `fog` would be a method of a class, called as `' + file.charAt(0).toUpperCase() + file.slice(1) + '.fog(' + b0 + ')`.' })
        ]
      };
    }
  });

  // ---- question 13: the loop makes the calls
  var NUDGES4 = [   // the gecko's new first line of `fog`
    { line: '    block = block + 1', f: function (n) { return n + 1; } }, { line: '    block = block - 1', f: function (n) { return n - 1; } },
    { line: '    block = block + 2', f: function (n) { return n + 2; } }, { line: '    block = block * 2', f: function (n) { return n * 2; } }
  ];
  var CALLER4_LIST = [];
  BLOCKS4.forEach(function (b, i) { NUDGES4.forEach(function (g, k) { [2, 3].forEach(function (j) { CALLER4_LIST.push([i, k, j]); }); }); });
  var TWO_NAMES4 = ['two names with two values', 'one name with one value'];
  kind('B2.3.4', {
    id: 'caller', q: 13, land: 3, form: 'Trace', tag: 'the caller', keeps: 'program B, with other blocks', list: CALLER4_LIST,
    make: function (r, item) {
      var blocks = BLOCKS4[item[0]], g = NUDGES4[item[1]], j = item[2], x = blocks[j - 1], inside = g.f(x), last = blocks[blocks.length - 1];
      var lines = [PY.fog_once[0], g.line].concat(PY.fog_once.slice(1));
      lines[5] = 'for block in [' + blocks.join(', ') + ']:';
      var nth = j === 2 ? 'second' : 'third', own = 'The `block` of `fog` is a parameter: a local name. Line 2 changes it, and the `block` of the loop keeps its value.';
      return {
        spec: { lines: lines, time: j },
        stem: [
          P('Program B runs with other blocks. The gecko has added a first line to `fog`: line 2.'),
          LINES(lines, 'Python', [2]),
          P('Freeze the program at the moment when `fog` is about to hand back its text for the ' + nth + ' time.')
        ],
        parts: [
          part('At that moment', [
            [num('`block` inside `fog`', inside, [[x, 'Line 2 has run: inside `fog`, `block` is now ' + inside + '.']]), num('`block` in the main program', x, [[inside, own]])],
            [said('`text` inside `fog`', 'Fogging at Blk ' + inside, [['Fogging at Blk ' + x, 'Line 3 runs after line 2, so it uses the changed `block`: ' + inside + '.'], ['Fogging at Blk ' + inside + '. Close windows.', 'Line 4 does not change `text`. It hands back a longer text and leaves `text` as line 3 made it.']], true),
              num('lines printed so far', j - 1, [[j, 'The ' + nth + ' notice is not printed yet: `fog` has not handed it back.']])]
          ]),
          part('The whole run', [
            [seq('the notices are for Blk, in order', blocks.map(g.f), [[blocks, 'Line 2 changes `block` inside `fog` before the text is made.']])],
            [num('after the loop, `block` in the main program is', last, [[g.f(last), own]]), pick('the `block` of `fog` and the `block` of the loop are', TWO_NAMES4, TWO_NAMES4[0], [[TWO_NAMES4[1], own]])]
          ], { why: own + ' So the loop still takes ' + blocks.join(', ').replace(/, (\d+)$/, ' and $1') + '.' })
        ]
      };
    }
  });

  // ===================== B2.5.1 Reading and writing files =====================
  var END_TOO51 = 'The line end is a character of the file too. Write it as `\\n`.';
  var W_FIRST51 = 'Opening with `"w"` empties the file first, so only the new count is in it.';
  var SLASH51 = 'A line end is written with a backslash: `\\n`.';
  var EMPTY51 = ['empty', 'nothing', '""', "''"];
  var WORKED51 = 'The worked program, as the first page prints it';
  function nl51(s) { return s + '\\n'; }                       // text as the page writes it, with \n for its line end
  function digits51(n) { return String(n).length; }
  function digitWords51(n) { return many(digits51(n), 'digit', 'digits'); }
  function times51(k) { return k === 1 ? 'once' : k === 2 ? 'twice' : ['three', 'four', 'five', 'six', 'seven'][k - 3] + ' times'; }
  function rep51(s, k) { var out = ''; while (k-- > 0) out += s; return out; }

  var STARTS51 = [0, 7, 8, 18, 19, 41, 98, 108, 189, 199, 365, 998, 999, 2026, 9998, 9999, 12345, 99998];   // not the counts of the page: 9, 99 and 1402
  kind('B2.5.1', {
    id: 'count', q: 1, land: 1, form: 'Predict', tag: 'the count', keeps: 'the lines of the program', list: STARTS51,
    make: function (r, n) {
      var a = n + 1, b = n + 2, c0 = digits51(n) + 1, ca = digits51(a) + 1, cb = digits51(b) + 1;
      var first = 'The bot turns the text into a number first, then adds 1 to it.';
      var grows = function (c, was, count) { return c !== was ? [was, 'The count now has ' + digitWords51(count) + '. With the line end that makes ' + c + '.'] : null; };
      var files = sameWidth([
        words('after morning 1: the file holds', [nl51(a)], [[String(a), END_TOO51], [nl51(n) + nl51(a), W_FIRST51], [a + '/n', SLASH51], [nl51(n), 'The bot writes the new count back, with a line end.']], nl51(a)),
        words('after morning 2: the file holds', [nl51(b)], [[String(b), END_TOO51], [nl51(a) + nl51(b), W_FIRST51], [nl51(n) + nl51(a) + nl51(b), W_FIRST51], [b + '/n', SLASH51],
          [nl51(a), 'That was morning 1. On morning 2 the bot reads ' + a + ' and writes the new count back.']], nl51(b))
      ]);
      return {
        spec: { start: n },
        stem: [P('On another laptop, `count.txt` holds `' + n + '` and a line end. The worked program runs on two mornings. Write `\\n` for a line end.'), CODE('count', { fold: WORKED51 })],
        parts: [
          part('The screen and the file', [
            [num('after morning 1: the screen shows `Good morning number`', a, [[n, 'The bot adds 1 to the count that it read, and prints the new count.'], [Number(n + '1'), first]]),
              files[0],
              num('after morning 1: characters in the file', ca, [grows(ca, c0, a), [ca - 1, 'Count the line end too: ' + digitWords51(a) + ' and `\\n`.'], [c0 + ca, W_FIRST51]])],
            [num('after morning 2: the screen shows `Good morning number`', b, [[a, 'That was morning 1. The file now holds ' + a + ', and the bot adds 1.'], [Number(a + '1'), first], [n, 'The file changes every morning. On morning 2 the bot reads ' + a + '.']]),
              files[1],
              num('after morning 2: characters in the file', cb, [grows(cb, ca, b), [cb - 1, 'Count the line end too: ' + digitWords51(b) + ' and `\\n`.'], [ca + cb, W_FIRST51], [c0 + ca + cb, W_FIRST51]])]
          ], { show: [TABLE(['when', 'the screen shows', 'the file holds', 'characters in the file'], [
            ['at the start', 'nothing yet', '`' + nl51(n) + '`', String(c0)],
            ['after morning 1', '`Good morning number ' + a + '`', '`' + nl51(a) + '`', String(ca)],
            ['after morning 2', '`Good morning number ' + b + '`', '`' + nl51(b) + '`', String(cb)]], null, true)] }),
          part('On morning 2, the number of characters that `text` holds', [[
            num('in Python', ca, [[ca - 1, 'Python\'s `readline` gives the line end too: `"' + nl51(a) + '"`.'], cb !== ca ? [cb, 'On morning 2 the bot reads what morning 1 left: `' + a + '` and a line end.'] : null, c0 !== ca ? [c0, 'On morning 2 the file holds `' + a + '` and a line end.'] : null]),
            num('in Java', ca - 1, [[ca, 'Java\'s `readLine` leaves the line end out: `"' + a + '"`.'], cb !== ca ? [cb - 1, 'On morning 2 the bot reads what morning 1 left: `' + a + '`.'] : null, c0 !== ca ? [c0 - 1, 'On morning 2 the file holds `' + a + '` and a line end, and Java leaves the line end out.'] : null])
          ]], { why: 'On morning 2 the file holds `' + a + '` and a line end. Python\'s `readline` gives the line end too, and Java\'s `readLine` leaves it out.' })
        ]
      };
    }
  });

  var NOTES51 = [];   // [what the note holds, what a program writes, the program that the fifth one follows, how many times it adds]. Not the page's ok and hi
  [['on', 'off'], ['up', 'down'], ['yes', 'no'], ['in', 'out'], ['red', 'blue'], ['one', 'two'], ['cat', 'dog'], ['am', 'pm']].forEach(function (p, i) {
    [0, 1, 2].forEach(function (j) { NOTES51.push([p[0], p[1], 1 + (i + j) % 4, 2 + (i + 2 * j) % 3]); });
  });
  kind('B2.5.1', {
    id: 'mode', q: 2, land: 1, form: 'Compare', tag: 'the mode', keeps: 'a note of one line', list: NOTES51,
    make: function (r, item) {
      var old = item[0], neu = item[1], p = item[2], k = item[3];
      var row = function (n, mode, writes) { return 'program ' + n + ': `"' + mode + '"`, ' + (writes ? 'then it writes `' + nl51(neu) + '`' : 'and it writes nothing'); };
      var emptied = 'Opening with `"w"` empties the file at once, even when nothing is written afterwards.';
      var holds = sameWidth([
        words(row(1, 'w', true), [nl51(neu)], [[nl51(old) + nl51(neu), 'Program 1 opens with `"w"`, which empties the file first. Only the new text is in it.'], [neu, 'Program 1 writes `' + neu + '` and a line end. ' + SLASH51], [neu + '/n', SLASH51]], nl51(neu)),
        words(row(2, 'a', true), [nl51(old) + nl51(neu)], [[nl51(neu), 'Program 2 opens with `"a"`, which keeps the old text and writes after its end.'], [old + nl51(neu), 'The old text ends with a line end, so `' + neu + '` starts a new line.'],
          [nl51(neu) + nl51(old), '`"a"` writes after the end of the old text, not in front of it.'], [nl51(old) + neu, 'Program 2 writes a line end after `' + neu + '` as well.']], nl51(old) + nl51(neu)),
        words(row(3, 'w', false), EMPTY51, [[nl51(old), 'Program 3: ' + emptied.charAt(0).toLowerCase() + emptied.slice(1)], [old, 'Program 3: ' + emptied.charAt(0).toLowerCase() + emptied.slice(1)]], 'empty'),
        words(row(4, 'a', false), [nl51(old)], EMPTY51.map(function (e) { return [e, 'Program 4 opens with `"a"`, which empties nothing. The old text stays.']; }).concat([[old, 'After program 4 the file still holds its line end. ' + SLASH51]]), nl51(old))
      ]);
      var before = [1, 2, 0, 1][p - 1], lines = before + 1, run = rep51(neu, k);
      var was = ['`' + neu + '`', '`' + old + '` and `' + neu + '`', '', '`' + old + '`'][p - 1];
      return {
        spec: { holds: old, writes: neu, after: p, times: k },
        stem: [
          P('`note.txt` holds `' + old + '` and a line end. Four programs each start from this file. Each one opens the file, writes or does not write, and closes it.'),
          TABLE(['program', 'it opens with', 'then it writes'], [['1', '`"w"`', '`' + nl51(neu) + '`'], ['2', '`"a"`', '`' + nl51(neu) + '`'], ['3', '`"w"`', 'nothing'], ['4', '`"a"`', 'nothing']]),
          P('Write `\\n` for a line end, and "empty" for a file with no characters.')
        ],
        parts: [
          part('What the file holds after each program', [[holds[0], holds[1]], [holds[2], holds[3]]], { show: [TABLE(['program', 'it opens with', 'then it writes', 'the file holds, afterwards'], [
            ['1', '`"w"`', '`' + nl51(neu) + '`', '`' + nl51(neu) + '`'], ['2', '`"a"`', '`' + nl51(neu) + '`', '`' + nl51(old) + nl51(neu) + '`'], ['3', '`"w"`', 'nothing', 'empty'], ['4', '`"a"`', 'nothing', '`' + nl51(old) + '`']])] }),
          part('After program ' + p + ', a fifth program adds `' + neu + '` ' + times51(k) + ', with no line end', [[
            num('lines in the file', lines, [
              [before + k, '`write` adds no line end by itself, so the ' + k + ' `' + neu + '` stand on one line: `' + run + '`.'],
              before ? [before, 'The text that program ' + p + ' left ends with a line end, so the new text starts a new line.'] : [0, 'Program ' + p + ' left the file empty. The new text is its first line.'],
              [k, '`write` adds no line end by itself, so the ' + k + ' `' + neu + '` stand on one line.'],
              [lines + 1, 'Program ' + p + ' left ' + many(before, 'line', 'lines') + '. The new text makes one more, and no line comes after it.']
            ])
          ]], { why: before ? 'The file holds ' + was + ', and then `' + run + '` on one line.' : 'Program 3 left the file empty, so it holds one line: `' + run + '`.' })
        ]
      };
    }
  });

  var STUCK51 = [[6, 2], [6, 4], [29, 3], [29, 5], [99, 2], [99, 4], [250, 3], [250, 5], [999, 2], [999, 4], [1999, 3], [1999, 5], [2026, 2], [2026, 4], [4999, 3], [4999, 5]];   // [the count in the file, the mornings]. Not the page's 1402
  kind('B2.5.1', {
    id: 'append', q: 3, land: 1, form: 'Sabo', bug: true, tag: 'one letter', keeps: 'every other line', list: STUCK51,
    make: function (r, item) {
      var n = item[0], m = item[1], a = n + 1;
      var stuck = 'Every morning the bot reads the first line, which is always `' + n + '`. So it writes ' + a + ' every time.';
      var oldest = 'Nothing in front of the first line ever changes. It is the oldest count.';
      return {
        spec: { start: n, mornings: m },
        stem: [
          P('The gecko changes one letter of the worked program again: the `"w"` becomes `"a"`. In Java it adds `, true` after the file\'s name. This time the file holds `' + n + '` and a line end, and the bot runs on ' + m + ' mornings.'),
          CODE('count', { fold: 'The worked program, after the gecko', edits: [['"w"', '"a"']], java: [['FileWriter("count.txt")', 'FileWriter("count.txt", true)']] })
        ],
        parts: [
          part('After the ' + m + ' mornings', [
            [num('lines in the file', m + 1, [[1, 'With `"a"` nothing is emptied. Each morning adds a line.'], [m, 'The file held one line before the first morning, and each of the ' + m + ' mornings adds one.']])],
            [num('the first line', n, [[a, oldest], [n + m, oldest]]),
              num('the last line', a, [[n + m, stuck], [n + m - 1, stuck], [n, 'The bot adds 1 to the count that it read, and writes the new count after the end.']])]
          ], { why: 'The file holds `' + n + '`, and then `' + a + '` ' + times51(m) + '.' }),
          part('On morning ' + m, [[
            num('the screen shows `Good morning number`', a, [[n + m, stuck], [n + m - 1, stuck], [n, 'The bot still adds 1 to the line that it reads.']])
          ]], { why: 'The count is stuck at ' + a + ', and the file grows by one line a day.' }),
          part('The worked program with its `"w"`, on the same ' + m + ' mornings', [[
            num('on morning ' + m + ' the screen shows `Good morning number`', n + m, [[a, 'With `"w"` the file holds the newest count only, so the bot reads a new count every morning.'], [n + m + 1, 'Morning 1 shows ' + a + '. Each later morning adds 1.'], [n + m - 1, 'Morning 1 shows ' + a + ' already. Each later morning adds 1.']]),
            num('lines in the file afterwards', 1, [[m + 1, 'With `"w"` the file is emptied before each write, so it holds one line.'], [m, 'With `"w"` the file is emptied before each write, so it holds one line.']])
          ]], { why: 'With `"w"` the file always holds one line, the newest count. After ' + m + ' mornings that is `' + (n + m) + '`.' })
        ]
      };
    }
  });

  // ---- question 4: the loop on another chat
  function FILE(lines, cap) { var b = { t: 'code', lang: 'file', lines: lines }; if (cap) b.cap = cap; return b; }   // what a file holds, line by line. The numbers are those of its lines
  var GREET51 = 'Good morning';
  var CHAT51 = {   // messages of the block's chat. None is a line of the page
    once: ['Good morning everyone', 'Good morning! Rain again today', 'Good morning to all', 'Good morning from the lift'],
    twice: ['Good morning! Good morning! Good morning!', 'Good morning auntie! Good morning uncle!'],
    inside: ['Good mornings are back'],
    miss: ['good morning everyone', 'GOOD MORNING!', 'Good Morning all', 'Morning! Good to see the sun'],
    plain: ['Lift B is working again', 'Who left a trolley in the lift?', 'The juice machine has cups again', 'Found a key at the letterboxes']
  };
  var DOORS51 = ['#06-02', '#07-06', '#08-01', '#10-05', '#11-03', '#12-07', '#06-08', '#09-06'];   // other households of the block: no flat of this book, and not the #09-04 of the page
  var HOLDS51 = ['a line end: "\\n"', 'the empty text: ""', 'null: no text at all'];
  var BOOL51 = ['true', 'false'];
  function greets51(line) { return line.indexOf(GREET51) >= 0; }
  function greetings51(line) { return line.split(GREET51).length - 1; }                      // how often the greeting stands in the line
  function nearly51(line) { return /good/i.test(line) && /morning/i.test(line); }            // a greeting for a reader who does not mind the letters, the space or the order
  function wordly51(line) { return /Good morning(?![a-z])/.test(line); }                     // a greeting for a reader who wants it to end as a word
  function clock51(m) { return '0' + (6 + Math.floor(m / 60)) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); }
  function chat51(r) { // a chat of 3 to 5 lines: one blank line, a greeting, and a line that tests the reader
    var n = r.int(3, 5), tricky = r.pick(['twice', 'inside', 'miss', 'miss']), kinds = [tricky], pool = {}, k;
    if (tricky === 'miss') kinds.push('once');
    while (kinds.length < n - 1) kinds.push(r.pick(['once', 'plain', 'miss', 'plain', 'twice']));
    kinds = r.shuffle(kinds);
    for (k in CHAT51) pool[k] = r.shuffle(CHAT51[k]);
    var doors = r.sample(DOORS51, n - 1), minute = r.int(0, 4), blank = r.int(0, n - 1), lines = [], i = 0;
    kinds.forEach(function (kd) {
      var text = pool[kd].length ? pool[kd].pop() : pool.plain.pop();
      lines.push(clock51(minute) + ' ' + doors[i++] + ': ' + text);
      minute += r.int(1, 9);
    });
    lines.splice(blank, 0, '');
    return lines;
  }
  kind('B2.5.1', {
    id: 'greet', q: 4, land: 2, form: 'Trace', tag: 'the file', keeps: 'the loop that reads to the end', of: 36,
    make: function (r) {
      var lines = chat51(r), n = lines.length, blank = lines.indexOf('') + 1, count = 0, counts = [], rows = [];
      lines.forEach(function (line, i) {
        if (greets51(line)) count++;
        counts.push(count);
        rows.push([String(i + 1), line ? '`' + line + '`' : 'a blank line', 'true', String(count)]);
      });
      counts.push(count);
      rows.push([String(n + 1), 'no line is left', 'false', String(count)]);
      var total = count;
      var run = function (adds) { var c = 0, out = lines.map(function (line) { c += adds(line); return c; }); out.push(c); return out; };
      var often = run(greetings51), nearly = run(function (line) { return nearly51(line) ? 1 : 0; }), wordly = run(function (line) { return wordly51(line) ? 1 : 0; });
      var insideAt = lines.findIndex(function (line) { return greets51(line) && !wordly51(line); }) + 1;
      var twiceAt = lines.findIndex(function (line) { return greetings51(line) > 1; }) + 1, missAt = lines.findIndex(function (line) { return nearly51(line) && !greets51(line); }) + 1;
      var blankIsLine = 'At the blank line, the reader gives `"\\n"` in Python and `""` in Java. Neither is the sign for the end, so the test is true.';
      var atEnd = 'At the last call no line is left, so the reader gives `""` in Python and `null` in Java. The test is false and the loop ends.';
      return {
        spec: { lines: lines },
        stem: [
          P('On another morning `chat.txt` holds these ' + n + ' lines, each with a line end. Line ' + blank + ' is blank. The program of question 4 runs on this file. Trace it as in question 4, with one row for each call of `readline`, which Java spells `readLine`. The count of a row is `count` after the `if` has looked at what that call met.'),
          FILE(lines, '`chat.txt`'),
          CODE('mornings', { fold: 'The program of question 4' })
        ],
        parts: [
          part('The calls, one after the other', [
            [seq('`count` of each row, from the first call to the last', counts, [
              twiceAt ? [often, 'Line ' + twiceAt + ' greets more than once, but the `if` asks only whether a greeting is in the line. It adds 1.'] : null,
              missAt ? [nearly, 'The test looks for `Good morning` exactly: a capital G, a small m and one space between the two words. Line ' + missAt + ' does not hold that.'] : null,
              insideAt ? [wordly, 'Line ' + insideAt + ' holds `Good morning` inside `Good mornings`. The test asks only whether these letters are in the line, so the line counts.'] : null,
              [[0].concat(counts.slice(0, n)), 'A row gives `count` after the `if` has looked at the line of that call, not before.'],
              [counts.slice(0, n), 'One more call finds the end of the file. That call has a row too.'],
              blank < n ? [counts.slice(0, blank), 'A blank line is a line, so the loop goes on after call ' + blank + '.'] : null,
              [counts.slice(0, blank - 1).concat(counts.slice(blank)), 'The blank line gets a call of its own: call ' + blank + '. The count stays as it is there.']
            ])],
            [pick('at the blank line: the loop\'s test', BOOL51, 'true', [['false', blankIsLine]]),
              pick('at the last call: the loop\'s test', BOOL51, 'false', [['true', atEnd]])]
          ], { show: [TABLE(['call', 'what it meets in the file', 'the loop\'s test', '`count`, afterwards'], rows, null, true)] }),
          part('What `line` holds', [
            [pick('in Python, at the blank line', HOLDS51, HOLDS51[0], [[HOLDS51[1], 'In Python a blank line still has its line end, so `readline` gives `"\\n"`. `""` is the sign for the end of the file.'], [HOLDS51[2], 'Python has no `null`. At a blank line its `readline` gives `"\\n"`.']]),
              pick('in Python, at the last call', HOLDS51, HOLDS51[1], [[HOLDS51[0], 'That is what Python gives for a blank line. When no line is left, `readline` gives `""`.'], [HOLDS51[2], 'Python has no `null`. When no line is left, its `readline` gives `""`.']])],
            [pick('in Java, at the blank line', HOLDS51, HOLDS51[1], [[HOLDS51[0], 'Java\'s `readLine` leaves the line end out, so a blank line gives `""`.'], [HOLDS51[2], 'In Java, `null` is the sign for the end of the file. A blank line gives `""`.']]),
              pick('in Java, at the last call', HOLDS51, HOLDS51[2], [[HOLDS51[1], 'That is what Java gives for a blank line. When no line is left, `readLine` gives `null`.'], [HOLDS51[0], 'Java\'s `readLine` never gives a line end. When no line is left, it gives `null`.']])]
          ], { why: 'Python: `"\\n"`, then `""`. Java: `""`, then `null`. The loop\'s test must tell a blank line from the end of the file.' }),
          part('The loop on this file', [[
            num('the body of the loop runs', n, [[n - 1, 'The blank line is a line too, and the body runs for it.'], [n + 1, 'The last call finds no line, so the body does not run for it.'], [total, 'The body runs for every line, with a greeting or without. ' + total + ' is the count of greetings.']], { u: 'times' }),
            num('the program asks for a line', n + 1, [[n, 'One more call is needed to find the end of the file.'], [n + 2, 'The ' + n + ' lines take ' + n + ' calls, and one more finds the end.']], { u: 'times' })
          ]], { why: many(n, 'line', 'lines') + ', and one more call that finds the end.' })
        ]
      };
    }
  });

  // ---- question 5: the close, gone or in the wrong place
  var CLOSE51 = [];   // [what the gecko does, the count in the file]. Not the page's 1402
  [41, 365, 999, 2026, 9999, 120].forEach(function (n, i) { ['writer', 'reader', 'early'].forEach(function (what, j) { CLOSE51.push([what, n + j * (i + 1)]); }); });
  kind('B2.5.1', {
    id: 'close', q: 5, land: 2, form: 'Why like that?', tag: 'the close', keeps: 'the worked program and its file', list: CLOSE51,
    make: function (r, item) {
      var what = item[0], n = item[1], a = n + 1, b = n + 2, c0 = digits51(n) + 1, c1 = digits51(a) + 1;
      var py = PY.count.slice(), jv = JV.count.slice(), code = { t: 'code', lang: 'python', cap: 'The worked program, after the gecko' }, did, t;
      if (what === 'early') {
        t = py[5]; py[5] = py[6]; py[6] = t;
        t = jv[6]; jv[6] = jv[7]; jv[7] = t;
        code.mark = [6, 7];
        did = 'The gecko swaps two lines of the worked program: now `writer.close()` comes before the line that writes.';
      } else {
        py.splice(py.indexOf(what + '.close()'), 1);
        jv.splice(jv.indexOf(what + '.close();'), 1);
        did = 'The gecko deletes one line of the worked program: `' + what + '.close()`.';
      }
      code.lines = py;
      code.java = what === 'early' ? { lines: jv, mark: [7, 8] } : { lines: jv };
      var shows = ['Good morning number ' + a, 'Good morning number ' + n, 'an error and no greeting'];
      var next = ['prints the count ' + b, 'starts again from 1', 'stops with an error'];
      var noOne = 'No line of the program sets the count to 1.', end = 'Count the line end too: ' + digitWords51(a) + ' and `\\n`.';
      var screen, pyFile, jvFile, pyNext, jvNext, why1, why2;
      if (what === 'writer') {
        screen = pick('the screen shows', shows, shows[0], [[shows[1], 'The bot adds 1 to the count that it read, and prints the new count.'], [shows[2], 'Every line that is left runs without an error. The trouble is in the file, not on the screen.']]);
        pyFile = num('in Python, characters in the file afterwards', c1, [[0, 'On this laptop Python closed the file by itself when the program ended, so the count reached the file.'], [c1 - 1, end], c0 !== c1 ? [c0, 'Python\'s file now holds `' + a + '` and a line end.'] : null]);
        jvFile = num('in Java, characters in the file afterwards', 0, [[c1, 'Java\'s writer still held the text in memory when the program ended. With no `close`, the text never reached the file.'], c0 !== c1 ? [c0, 'Opening to write emptied the file at once. The old count is gone as well.'] : null]);
        pyNext = pick('the Python program', next, next[0], [[next[2], 'On this laptop Python saved the count when the program ended. Its file holds `' + a + '`, so the next morning goes well.'], [next[1], noOne]]);
        jvNext = pick('the Java program', next, next[2], [[next[0], 'The count ' + a + ' never reached Java\'s file. The file is empty.'], [next[1], noOne + ' It tries to turn what it read into a number, and it read nothing.']]);
        why1 = 'Opening to write empties the file at once. `write` hands the text to the writer, and the writer sends it to the file when it is closed. On this laptop Python closed the file by itself at the end. Java did not.';
        why2 = 'Java reads an empty file: `readLine` gives `null`, and `null` cannot be turned into a number. Python\'s own tutorial warns not to count on the closing that saved its count.';
      } else if (what === 'reader') {
        screen = pick('the screen shows', shows, shows[0], [[shows[1], 'The bot adds 1 to the count that it read, and prints the new count.'], [shows[2], 'Every line that is left runs. A reader that stays open stops nothing here.']]);
        pyFile = num('in Python, characters in the file afterwards', c1, [[0, 'The writer is closed, so its text reached the file. The line that is gone closed the reader, and a reader holds no text to save.'], [c1 - 1, end]]);
        jvFile = num('in Java, characters in the file afterwards', c1, [[0, 'In Java too the writer is closed, so its text reached the file. Only the reader stays open.'], [c1 - 1, 'In Java too the file holds a line end after the count.']]);
        pyNext = pick('the Python program', next, next[0], [[next[2], 'Python\'s file holds `' + a + '` and a line end, so the next morning goes well.'], [next[1], noOne]]);
        jvNext = pick('the Java program', next, next[0], [[next[2], 'Java\'s file holds `' + a + '` and a line end as well, so the next morning goes well.'], [next[1], noOne + ' Java reads ' + a + ' and adds 1.']]);
        why1 = 'The text of a writer waits in memory until `close`. A reader has nothing that waits, so the count is saved in both languages.';
        why2 = 'The program works without `reader.close()`. Close a reader all the same: closing frees what the system keeps for an open file.';
      } else {
        screen = pick('the screen shows', shows, shows[2], [[shows[0], 'The program stops at the line that writes, because the writer is closed by then. It never reaches the line that prints.'], [shows[1], 'The program stops at the line that writes, and prints no count at all.']]);
        pyFile = num('in Python, characters in the file afterwards', 0, [[c1, 'In Python the writer is closed before it is given the text, so the text never reaches the file. The file was emptied when it was opened.'], c0 !== c1 ? [c0, 'Opening to write emptied Python\'s file at once, before the error.'] : null]);
        jvFile = num('in Java, characters in the file afterwards', 0, [[c1, 'In Java the writer is closed first as well, and `write` then throws an exception. The file was emptied when it was opened.'], c0 !== c1 ? [c0, 'Opening to write emptied Java\'s file at once, before the exception.'] : null]);
        pyNext = pick('the Python program', next, next[2], [[next[0], 'Python\'s file is empty, so `readline` gives `""`, and `""` cannot be turned into a number.'], [next[1], noOne + ' Python tries to turn `""` into a number.']]);
        jvNext = pick('the Java program', next, next[2], [[next[0], 'Java\'s file is empty, so `readLine` gives `null`, and `null` cannot be turned into a number.'], [next[1], noOne + ' Java tries to turn `null` into a number.']]);
        why1 = 'A closed writer cannot write: Python raises a `ValueError` and Java throws an `IOException`. By then the file is empty, because opening to write emptied it.';
        why2 = 'The count is lost in both languages. The next morning has nothing to read.';
      }
      return {
        spec: { gecko: what, start: n },
        stem: [P('On another laptop `count.txt` holds `' + n + '` and a line end. ' + did + ' The program runs this morning, and again on the next morning.'), code],
        parts: [
          part('This morning', [[screen], [pyFile, jvFile]], { why: why1 }),
          part('On the next morning', [[pyNext, jvNext]], { why: why2 })
        ]
      };
    }
  });

  // ---- question 6: more steps, and whether each runs
  var RUNS51 = ['it runs', 'it stops'];
  var NOT_THERE51 = 'A file that is opened to write or to add is made when it is not there. It starts empty.';
  var STEPS51 = {   // Python and Java agree on every step here: each was run in both. page: a row of the page's own table
    'read-missing': { say: 'opening, to read, a file that is not there', note: 'It stops: there is nothing to read.', hint: 'There is nothing to read, so both languages stop with an exception.', page: true,
      names: ['FileNotFoundError', 'FileNotFoundException'] },
    'add-missing': { say: 'opening, to add, a file that is not there', runs: true, note: 'It runs, and makes an empty file.', hint: NOT_THERE51, page: true },
    'write-missing': { say: 'opening, to write, a file that is not there', runs: true, note: 'It runs, and makes an empty file.', hint: NOT_THERE51 },
    'read-at-end': { say: 'reading a line when the place mark is at the end of the file', runs: true, note: 'It runs: the reader gives `""` in Python and `null` in Java.',
      hint: 'Reading at the end is no error. The reader gives `""` in Python and `null` in Java, and that is how a loop knows when to stop.', page: true },
    'read-empty': { say: 'reading a line from a file that is empty', runs: true, note: 'It runs: the end is reached at once, so the reader gives `""` in Python and `null` in Java.',
      hint: 'Reading from an empty file is no error. The reader gives the sign for the end at once.' },
    'read-closed': { say: 'reading a line from a reader that has been closed', note: 'It stops: `ValueError` in Python, `IOException` in Java.', hint: 'A closed reader cannot read. Python raises a `ValueError` and Java throws an `IOException`.', page: true },
    'write-closed': { say: 'writing with a writer that has been closed', note: 'It stops: `ValueError` in Python, `IOException` in Java.', hint: 'A closed writer cannot write. Python raises a `ValueError` and Java throws an `IOException`.' },
    'open-w-full': { say: 'opening, with `"w"`, a file that holds a year of chat', runs: true, note: 'It runs. That is the danger: nothing warns, and the file is empty.', hint: 'Nothing stops it and nothing warns. That is the danger.', page: true },
    'open-a-full': { say: 'opening, with `"a"`, a file that holds a year of chat', runs: true, note: 'It runs, and the year of chat stays. New text would go after its end.', hint: 'Opening to add empties nothing and stops nothing. The year of chat stays.' },
    'open-r-empty': { say: 'opening, to read, a file that is empty', runs: true, note: 'It runs. An empty file is still a file.', hint: 'An empty file is there, so it can be opened. Only a file that is not there stops the program.' },
    'close-twice': { say: 'closing a reader that is closed already', runs: true, note: 'It runs. Closing again does nothing.', hint: 'Closing a reader again does nothing, in Python and in Java. Nothing stops.' },
    'int-blank': { say: 'turning a blank line into a whole number', note: 'It stops: `ValueError` in Python, `NumberFormatException` in Java.', hint: 'A blank line holds no digits, so it cannot be turned into a number. Both languages stop with an exception.',
      names: ['ValueError', 'NumberFormatException'] },
    'int-word': { say: 'turning the line `ten` into a whole number', note: 'It stops: `ValueError` in Python, `NumberFormatException` in Java.', hint: 'The word `ten` is not written in digits, so it cannot be turned into a number. Both languages stop with an exception.',
      names: ['ValueError', 'NumberFormatException'] }
  };
  var GOES51 = [['add-missing', 'write-missing'], ['read-at-end', 'read-empty'], ['open-w-full', 'open-a-full'], ['open-r-empty'], ['close-twice']];   // at most one of each pair of look-alikes
  var NAMED51 = [['read-missing'], ['int-blank', 'int-word']];   // the steps whose exception a learner should name
  var ASKS51 = { 'read-missing': 'A program opens, to read, a file that is not there', 'int-blank': 'A program turns a blank line into a whole number', 'int-word': 'A program turns the line `ten` into a whole number' };
  function steps51(r) { // five steps: one to three of them stop, and at least three are not rows of the page
    for (;;) {
      var named = r.pick([NAMED51[0], NAMED51[1], []]), stops = r.sample(['read-closed', 'write-closed'], r.int(named.length ? 0 : 1, 2));
      if (named.length) stops.push(r.pick(named));
      var runs = r.sample(GOES51, 5 - stops.length).map(function (pair) { return r.pick(pair); }), all = r.shuffle(stops.concat(runs));
      if (all.filter(function (id) { return !STEPS51[id].page; }).length >= 3) return all;
    }
  }
  function lower51(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  var MISSING51 = [['ioexception', 'That is its family in Java. This one has a name of its own, which says what is missing.'], ['oserror', 'That is its family in Python. This one has a name of its own, which says what is missing.'],
    ['ioerror', 'That is an older name for its family in Python. This one has a name of its own, which says what is missing.'], ['valueerror', 'A `ValueError` is for a value that cannot be used, such as text that spells no number. Here a file is missing.'],
    ['filenotfound', 'Nearly. The name ends in `Error` in Python and in `Exception` in Java.'], ['nosuchfileexception', 'That one comes from another Java class, `Files`. A `FileReader` throws a `FileNotFoundException`.']];
  var NO_NUMBER51 = [['typeerror', 'A `TypeError` is for a value of the wrong type. Here the type is right, text, but the text spells no number.'], ['numberformaterror', 'Nearly. Python names it `ValueError`, and Java `NumberFormatException`.'],
    ['valueexception', 'Nearly. Python names it `ValueError`, and Java `NumberFormatException`.'], ['filenotfounderror', 'The file is there, and the line was read. What fails is turning the text into a number.'],
    ['filenotfoundexception', 'The file is there, and the line was read. What fails is turning the text into a number.'], ['exception', 'That is the family of them all. This one has a name of its own.'],
    ['numberformat', 'Nearly. In Java the name ends in `Exception`: `NumberFormatException`.'], ['inputmismatchexception', 'That one comes from a `Scanner`. `Integer.parseInt` throws a `NumberFormatException`.']];
  kind('B2.5.1', {
    id: 'steps', q: 6, land: 2, form: 'Can or not?', tag: 'the step, and whether the file is there', keeps: 'one small step at a time', of: 40,
    make: function (r) {
      var ids = steps51(r), old = r.pick([12, 30, 52, 365]), writes = r.int(0, 3);
      // the second part opens a full file, so it takes the mode that no row asks about: it must not say that such a row runs
      var mode = ids.indexOf('open-w-full') >= 0 ? 'a' : ids.indexOf('open-a-full') >= 0 ? 'w' : r.pick(['w', 'a']);
      // the exception to name belongs to a step that is no row here, so that the last part says nothing about a row
      var free = NAMED51.filter(function (pair) { return !pair.some(function (id) { return ids.indexOf(id) >= 0; }); }), ask = r.pick(r.pick(free)), names = STEPS51[ask].names;
      var ticks = ids.map(function (id, i) { var s = STEPS51[id]; return pick('row ' + (i + 1) + ': ' + s.say, RUNS51, RUNS51[s.runs ? 0 : 1], [[RUNS51[s.runs ? 1 : 0], 'Row ' + (i + 1) + ': ' + lower51(s.hint)]]); });
      var left = mode === 'w' ? writes : old + writes, lines = many(old, 'line', 'lines');
      var wrong = mode === 'w'
        ? [[old + writes, 'Opening with `"w"` empties the file at once, whatever it held. Only the new lines are in it.'], [old, 'Opening with `"w"` empties the file at once. None of the ' + old + ' old lines is left.'],
          writes ? [0, 'The file is emptied when it is opened. Then the program writes ' + many(writes, 'line', 'lines') + '.'] : null]
        : [[writes, '`"a"` empties nothing. The ' + old + ' old lines stay, and new lines go after them.'], writes ? [old, 'The program adds ' + many(writes, 'line', 'lines') + ' after the ' + old + ' old ones.'] : [0, '`"a"` empties nothing. The ' + old + ' lines stay.']];
      return {
        spec: { steps: ids, name: ask, file: { lines: old, mode: mode, writes: writes } },
        stem: [P('Each row is one step of a program. Python and Java agree on every row.')],
        parts: [
          part('Does each step run, or does it stop with an error?', [ticks.slice(0, 3), ticks.slice(3)], { show: [TABLE(['row', 'the step', 'what happens'], ids.map(function (id, i) { return [String(i + 1), STEPS51[id].say, STEPS51[id].note]; }))] }),
          part('A file holds ' + lines + '. A program opens it with `"' + mode + '"`, writes ' + (writes ? many(writes, 'line', 'lines') : 'nothing') + ' and closes it', [[num('lines in the file afterwards', left, wrong)]],
            { why: mode === 'w' ? '`"w"` empties the file first, so it holds only what is written afterwards.' : '`"a"` keeps the ' + lines + ' and writes after them.' }),
          part(ASKS51[ask] + '. The exception, in your language', [sameWidth([words('its name', names, ask === 'read-missing' ? MISSING51 : NO_NUMBER51, names[0] + ' (Python) or ' + names[1] + ' (Java)')])])
        ]
      };
    }
  });

  // ---- question 7: the three loops on files of other shapes
  var SHAPES51 = ['W\n\nW\n', 'W\nW\nW', 'W\nW\n\n', '\nW\nW\n', 'W\n\n\nW\n', 'W\n\nW', '\n\n\n', 'W', '', 'W\nW\n\nW', '\n', 'W\nW\nW\nW\n', '\nW\n\nW\n', 'W\n\n', 'W\nW', '\n\n'];   // W: a word. The last line may have no line end
  var LOOP51 = ['runs once and stops', 'never ends', 'never starts'];
  kind('B2.5.1', {
    id: 'loops', q: 7, land: 3, form: 'Like that also can?', tag: 'the loop', keeps: 'a visit to every line', list: SHAPES51,
    make: function (r, shape) {
      var pool = r.shuffle(['hi', 'ok', 'yes', 'no', 'bye', 'wait']), text = shape.replace(/W/g, function () { return pool.pop(); });
      var open = text !== '' && text.charAt(text.length - 1) !== '\n';             // the last line has no line end
      var lines = text === '' ? [] : (open ? text : text.slice(0, -1)).split('\n'), n = lines.length;
      var ends = text.split('\n').length - 1, filled = lines.filter(function (l) { return l !== ''; }).length, shown = text.replace(/\n/g, '\\n');
      var named = lines.map(function (l) { return l ? '`' + l + '`' : 'a blank line'; }), tell;
      if (!n) tell = 'No characters, so no lines. Both loops end before their first round.';
      else if (n > 1 && !filled) tell = 'The file holds ' + n + ' lines, ' + (n === 2 ? 'both' : 'all') + ' blank.';
      else tell = 'The file holds ' + many(n, 'line', 'lines') + ': ' + (n === 1 ? named[0] : named.slice(0, -1).join(', ') + ' and ' + named[n - 1]) + '.' + (open ? ' The last line has no line end, and it is a line all the same.' : '');
      var first = lines[0] === '' ? 'The read before the loop gives the first line, a blank one: `"\\n"` in Python and `""` in Java. That is not the sign for the end, so the test is true.'
        : 'The read before the loop still gives the first line, so the test is true.';
      var whileLoop = n ? pick('question 4, without the reading line in its loop: the loop', LOOP51, LOOP51[1], [[LOOP51[0], 'Nothing changes `line` inside the loop now, so the test gives the same answer every time: true.'], [LOOP51[2], first]])
        : pick('question 4, without the reading line in its loop: the loop', LOOP51, LOOP51[2], [[LOOP51[1], 'The file is empty, so the read before the loop gives the sign for the end. The test is false the first time.'], [LOOP51[0], 'The file is empty, so the body of the `while` loop never runs.']]);
      var scanLoop = n ? pick('Java\'s `Scanner` loop, without `reader.nextLine()`: the loop', LOOP51, LOOP51[1], [[LOOP51[0], 'Without `nextLine` the reader never moves on, so `hasNextLine` gives true every time.'], [LOOP51[2], 'A line is left in the file, so `hasNextLine` is true the first time.']])
        : pick('Java\'s `Scanner` loop, without `reader.nextLine()`: the loop', LOOP51, LOOP51[2], [[LOOP51[1], 'The file is empty, so `hasNextLine` is false the first time.'], [LOOP51[0], 'No line is in the file, so the body of the `Scanner` loop never runs.']]);
      return {
        spec: { text: text },
        stem: [
          P((n || text ? '`chat.txt` holds these characters, where `\\n` is one line end: `' + shown + '`.' : '`chat.txt` is empty: it holds no characters.') + ' The two programs of question 7 run on this file. So does the program of question 4.'),
          CODE('lines_for', { fold: 'The two programs of question 7' }),
          CODE('mornings', { fold: 'The program of question 4' })
        ],
        parts: [
          part('The two programs of question 7', [[num('each of them prints', n, [
            open ? [ends, 'The text after the last line end is a line too, although no line end follows it.'] : null,
            !open && n ? [n + 1, 'A line end ends a line. Nothing comes after the last one, so no line starts there.'] : null,
            !n ? [1, 'An empty file has no line at all. Both programs print 0.'] : null,
            filled !== n ? [filled, 'A blank line is a line, and both loops visit it.'] : null
          ])]], { why: tell }),
          part('The program of question 4', [[num('the number of times that it asks for a line', n + 1, n ? [[n, 'One more call is needed to find the end of the file.'], [n + 2, 'The ' + many(n, 'line takes', 'lines take') + ' ' + many(n, 'call', 'calls') + ', and one more finds the end.']] : [[0, 'The read before the loop is a call too. It finds the end at once.'], [2, 'One call is enough: it finds the end at once.']])]],
            { why: n ? 'Once for each line, and once more to find the end.' : 'One call, which finds the end at once.' }),
          part('Each loop loses the line that reads', [[whileLoop, scanLoop]],
            { why: n ? 'Neither loop moves on without its reading line, so each test stays true for ever. Python\'s `for` has no such line to lose: it takes the next line by itself.'
              : 'On an empty file each test is false the first time, so the missing line is never needed. The mistake hides until the file has a line.' })
        ]
      };
    }
  });

  // ---- question 8: the same program on another file of amounts
  var AMOUNTS51 = [2, 6, 8, 10, 12, 16, 20, 28, 50, 88];
  var NOT_WHOLE51 = [['$5', 5, 'the sign in front is no digit'], ['$12', 12, 'the sign in front is no digit'], ['six', null, 'a word is no number for `int`'], ['two', null, 'a word is no number for `int`'], ['6.50', 6.5, 'a point is not part of a whole number'],
    ['8 dollars', 8, 'the word after the number is not part of a number'], ['1,000', 1000, 'a comma is not part of a number'], ['2x', 2, 'the letter is not part of a number']];   // [the line, the number that a kind reader sees in it, why the program cannot use it]. Python and Java refuse each one
  function gapped51(lines) { return lines.map(function (l) { return l.replace(/__([A-C])__/g, '[gap $1]'); }); }
  function packets51(r) { // five to seven lines: amounts, one blank line with an amount after it, and one or two more lines that are no whole numbers
    for (;;) {
      var n = r.int(5, 7), bad = r.sample(NOT_WHOLE51, r.int(1, 2)), good = r.sample(AMOUNTS51, n - 1 - bad.length);
      var lines = r.shuffle(bad.map(function (b) { return b[0]; }).concat(good.map(String), ['']));
      var at = lines.indexOf('');
      if (at > 0 && lines.slice(at + 1).some(function (l) { return /^\d+$/.test(l); }) && lines.slice(0, at).some(function (l) { return /^\d+$/.test(l); })) return lines;
    }
  }
  kind('B2.5.1', {
    id: 'amounts', q: 8, land: 3, form: 'Zhng it', tag: 'the lines', keeps: 'a read before and in the loop', of: 40,
    make: function (r) {
      var lines = packets51(r), n = lines.length, blank = lines.indexOf('') + 1, total = 0, before = 0, skipped = [], added = [], why = {};
      NOT_WHOLE51.forEach(function (b) { why[b[0]] = b; });
      lines.forEach(function (l, i) {
        if (!/^\d+$/.test(l)) { skipped.push(i + 1); return; }
        total += Number(l);
        added.push(i + 1);
        if (i + 1 < blank) before += Number(l);
      });
      var seen = skipped.filter(function (k) { return k !== blank && why[lines[k - 1]][1] != null; });   // the skipped lines in which a reader sees a number
      var no = function (k) { var b = why[lines[k - 1]]; return 'Line ' + k + ', `' + b[0] + '`, cannot be turned into a whole number: ' + b[2] + '. It is skipped, not added.'; };
      var kindly = total + sum(seen.map(function (k) { return why[lines[k - 1]][1]; }));
      var blankToo = 'A blank line cannot be turned into a number either. Line ' + blank + ' is skipped too.';
      return {
        spec: { lines: lines },
        stem: [
          P('`packet.txt` now holds these ' + n + ' lines, each with a line end. Line ' + blank + ' is blank. The program of question 8 runs on this file, with its three gaps filled correctly. It prints its total, and the number of lines skipped.'),
          FILE(lines, '`packet.txt`'),
          { t: 'code', lang: 'python', lines: gapped51(PY.packets), java: { lines: gapped51(JV.packets) }, fold: 'The program of question 8, with its three gaps' }
        ],
        parts: [
          part('What the program prints', [[
            num('the total', total, seen.map(function (k) { return [total + why[lines[k - 1]][1], no(k)]; }).concat([seen.length > 1 ? [kindly, no(seen[0])] : null,
              [before, 'The loop does not stop at the blank line. It skips line ' + blank + ' and goes on to the lines after it.']])),
            num('the number of lines skipped', skipped.length, [[skipped.length - 1, blankToo], [skipped.length + 1, 'The call at the end of the file gives the sign for the end, and the loop stops. Nothing is skipped there.'],
              [added.length, 'That is the number of lines that are added. Count the lines that are no whole numbers.']])
          ]], { show: [TABLE(['line', 'what it holds', 'the program'], lines.map(function (l, i) { return [String(i + 1), l ? '`' + l + '`' : 'a blank line', /^\d+$/.test(l) ? 'adds it' : 'skips it']; }))],
            why: added.map(function (k) { return lines[k - 1]; }).join(' + ') + ' = ' + total + '.' }),
          part('The lines that it skips', [[seq('their line numbers, in order', skipped, [[skipped.filter(function (k) { return k !== blank; }), blankToo], [added, 'Those lines are whole numbers. They are added, not skipped.'],
            [skipped.map(function (k) { return k - 1; }), 'The first line of a file is line 1.']])]],
            { why: 'None of these lines can be turned into a whole number, so each raises the exception that the loop catches.' }),
          part('The calls', [[num('the program asks for a line', n + 1, [[n, 'One more call is needed to find the end of the file.'], [added.length + 1, 'A skipped line was asked for and read as well. Every line takes one call.'], [n + 2, 'The ' + n + ' lines take ' + n + ' calls, and one more finds the end.']], { u: 'times' })]],
            { why: 'Once for each of the ' + n + ' lines, and once more to find the end.' })
        ]
      };
    }
  });

  // ---- question 9: from the size of the file back to the mornings
  var GROW51 = [   // [the count at the start, how many characters more, three lengths of time]. Not the page's 1402
    [7, 1, ['3 days', '3 weeks', '3 months']], [41, 2, ['3 months', '3 years', '30 years']], [365, 1, ['2 months', '2 years', '20 years']], [88, 1, ['2 days', '2 weeks', '2 months']],
    [2026, 1, ['2 years', '20 years', '200 years']], [999, 1, ['1 day', '1 week', '1 month']], [7, 2, ['3 days', '3 weeks', '3 months']], [365, 2, ['3 years', '30 years', '300 years']],
    [41, 1, ['2 weeks', '2 months', '2 years']], [500, 1, ['1 month', '1 year', '10 years']], [2026, 2, ['3 years', '30 years', '300 years']], [70, 2, ['3 weeks', '3 months', '3 years']],
    [5000, 1, ['1 year', '10 years', '100 years']], [990, 2, ['2 years', '25 years', '250 years']], [940, 1, ['2 days', '2 weeks', '2 months']], [9000, 1, ['3 months', '3 years', '30 years']]
  ];
  var DAYS51 = { day: 1, week: 7, month: 365.25 / 12, year: 365.25 };
  function days51(option) { var p = option.split(' '); return Number(p[0]) * DAYS51[p[1].replace(/s$/, '')]; }   // "3 weeks" in days
  function span51(option) { // "3 weeks are 21 mornings."
    var p = option.split(' '), exact = /^(day|week)s?$/.test(p[1]), d = Math.round(days51(option));
    return option + (p[0] === '1' ? ' is ' : ' are ') + (exact ? '' : 'about ') + many(d, 'morning', 'mornings') + '.';
  }
  function about51(m) { // 959 mornings, as a length of time
    var one = function (x) { var v = Math.round(x * 10) / 10; return v >= 100 ? nf(Math.round(v)) : String(v); };
    if (m < 28) return many(m, 'day', 'days');
    return m < 330 ? 'about ' + one(m / DAYS51.month) + ' months' : 'about ' + one(m / DAYS51.year) + ' years';
  }
  kind('B2.5.1', {
    id: 'digits', q: 9, land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the worked program', list: GROW51,
    make: function (r, item) {
      var start = item[0], more = item[1], options = item[2], d = digits51(start), c = d + 1, target = Math.pow(10, d + more - 1), m = target - start;
      var gap = function (o) { return Math.abs(Math.log(m / days51(o))); }, right = options.slice().sort(function (x, y) { return gap(x) - gap(y); })[0];
      var from = 'Each morning adds 1. From ' + start + ' to ' + target + ' is ' + target + ' \u2212 ' + start + '.';
      return {
        spec: { start: start, more: more, options: options },
        stem: [P('On another laptop the file holds `' + start + '` and a line end: ' + c + ' characters. Later the file holds ' + (c + more) + ' characters for the first time.'), CODE('count', { fold: WORKED51 })],
        parts: [
          part('The file holds ' + (c + more) + ' characters for the first time', [[num('the count in the file', target, [
            [target - 1, '`' + (target - 1) + '` and a line end are ' + (c + more - 1) + ' characters, one too few.'],
            [target * 10, 'That count has ' + (d + more + 1) + ' digits. With its line end the file would hold ' + (c + more + 1) + ' characters.'],
            start + 1 < target - 1 ? [start + 1, '`' + (start + 1) + '` and a line end are still ' + c + ' characters.'] : null,
            more > 1 ? [target / 10, '`' + (target / 10) + '` and a line end are ' + (c + 1) + ' characters. The file must grow by ' + more + ' characters.'] : null
          ])]], { why: many(d + more, 'digit', 'digits') + ' and a line end. ' + target + ' is the first count that needs them.' }),
          part('Starting from the file with `' + start + '`', [[num('mornings on which the bot has run', m, [[m + 1, from], m > 1 ? [m - 1, from] : null, [target, 'The file started at ' + start + ', not at 0.'],
            m > 100 && m % 100 ? [Math.round(m / 100) * 100, 'Work it out exactly: ' + target + ' \u2212 ' + start + '.'] : null])]], { why: target + ' \u2212 ' + start + ' = ' + m + '.' }),
          part('At one greeting a day', [[pick('nearer to', options, right, options.filter(function (o) { return o !== right; }).map(function (o) { return [o, span51(o)]; }))]],
            { why: (m === 1 ? 'One morning is 1 day: the file grows on the very next morning.' : nf(m) + ' mornings are ' + about51(m) + '.') })
        ]
      };
    }
  });

  // ---- question 10: other sentences, as lines of code
  var FILES51 = ['scores.txt', 'log.txt', 'menu.txt', 'diary.txt', 'orders.txt', 'visits.txt'];   // none is a file of the pages
  var NUMBERS51 = ['total', 'tally', 'points', 'steps'], TEXTS51 = ['row', 'entry', 'message', 'first'];   // no name is a file's name without its ending
  function quotes51(code) { return code.indexOf('"') < 0 ? [code] : [code, code.replace(/"/g, "'")]; }   // a line of Python: with double quotes, and with single ones
  var SEMI51 = 'A line of Java ends with a semicolon.';
  function java51(code, type) { return type ? [code, type + ' ' + code] : [code]; }   // a line of Java, also with the type in front
  function bare51(code, type) { return java51(code, type).map(function (c) { return [c.slice(0, -1), SEMI51]; }); }   // the same lines without their semicolon
  function either51(wrong) { var out = []; wrong.forEach(function (w) { quotes51(w[0]).forEach(function (c) { out.push([c, w[1]]); }); }); return out; }   // a trap is met in either kind of quotes
  var SAY51 = {   // each sentence: its words, the Python, the Java, and the lines that go wrong. Capital letters count, so every line is spelt as its language wants it
    openRead: function (f) {
      var py = 'reader = open("' + f + '", "r")', jv = 'reader = new BufferedReader(new FileReader("' + f + '"));';
      return { say: 'open `' + f + '` to read', py: py, jv: jv, forms: quotes51(py).concat(quotes51('reader = open("' + f + '")'), java51(jv, 'BufferedReader')), wrong: [
        ['reader = open("' + f + '", "w")', '`"w"` opens the file to write, and empties it. To read, open it with `"r"`.'], ['reader = open("' + f + '", "a")', '`"a"` opens the file to add at its end. To read, open it with `"r"`.'],
        ['open("' + f + '", "r")', 'Keep what `open` gives in `reader`. Without a name, nothing can read from the file.'], ['writer = open("' + f + '", "r")', 'A file that is opened to read is read from. Keep it in `reader`.'],
        ['reader = open(' + f + ', "r")', 'The name of the file is text, so it needs its quotes.'], ['reader = open("' + f + '", r)', 'The mode is text, so it needs its quotes: `"r"`.'],
        ['reader = new FileReader("' + f + '");', 'A `FileReader` has no `readLine`. Wrap it, as the worked program does: `new BufferedReader(new FileReader("' + f + '"))`.'],
        ['reader = new Scanner(new File("' + f + '"));', 'That is the reader of question 7. Here the reader is a `BufferedReader`, as in the worked program.']].concat(bare51(jv, 'BufferedReader')) };
    },
    openWrite: function (f) {
      var py = 'writer = open("' + f + '", "w")', jv = 'writer = new FileWriter("' + f + '");', jf = 'writer = new FileWriter("' + f + '", false);';
      return { say: 'open `' + f + '` to write, so that it starts empty', py: py, jv: jv, forms: quotes51(py).concat(java51(jv, 'FileWriter'), java51(jf, 'FileWriter')), wrong: [
        ['writer = open("' + f + '", "a")', '`"a"` keeps the old text. For a file that starts empty, open it with `"w"`.'], ['writer = new FileWriter("' + f + '", true);', 'With `, true` the old text is kept. For a file that starts empty, leave it out.'],
        ['open("' + f + '", "w")', 'Keep what `open` gives in `writer`. Without a name, nothing can write to the file.'], ['writer = open("' + f + '", "r")', '`"r"` opens the file to read. To write, open it with `"w"`.'],
        ['reader = open("' + f + '", "w")', 'A file that is opened to write is written to. Keep it in `writer`.'], ['writer = open(' + f + ', "w")', 'The name of the file is text, so it needs its quotes.'],
        ['writer = open("' + f + '", w)', 'The mode is text, so it needs its quotes: `"w"`.'], ['writer = open("' + f + '")', 'Without a mode, `open` opens the file to read. To write, give the mode `"w"`.']].concat(bare51(jv, 'FileWriter'), bare51(jf, 'FileWriter')) };
    },
    openAdd: function (f) {
      var py = 'writer = open("' + f + '", "a")', jv = 'writer = new FileWriter("' + f + '", true);';
      return { say: 'open `' + f + '` to add at its end', py: py, jv: jv, forms: quotes51(py).concat(java51(jv, 'FileWriter')), wrong: [
        ['writer = open("' + f + '", "w")', '`"w"` empties the file. To add at its end, open it with `"a"`.'], ['writer = new FileWriter("' + f + '");', 'Without `, true` the file is emptied. To add at its end: `new FileWriter("' + f + '", true)`.'],
        ['open("' + f + '", "a")', 'Keep what `open` gives in `writer`. Without a name, nothing can write to the file.'], ['writer = open("' + f + '", "r")', '`"r"` opens the file to read. To add at its end, open it with `"a"`.'],
        ['reader = open("' + f + '", "a")', 'A file that is opened to add is written to. Keep it in `writer`.'], ['writer = open(' + f + ', "a")', 'The name of the file is text, so it needs its quotes.'],
        ['writer = open("' + f + '", a)', 'The mode is text, so it needs its quotes: `"a"`.'], ['writer = open("' + f + '", "a+")', 'That opens the file to add and to read as well. The sentence asks only to add: `"a"`.']].concat(bare51(jv, 'FileWriter')) };
    },
    read: function (f, v) {
      var py = v + ' = reader.readline()', jv = v + ' = reader.readLine();', small = 'Java spells this call `readLine`, with a capital L.';
      return { say: 'read the next line into `' + v + '`', py: py, jv: jv, forms: [py].concat(java51(jv, 'String')), wrong: [
        [v + ' = reader.readLine()', 'Python spells this call `readline`, with a small l. ' + SEMI51], [v + ' = reader.readline();', small + ' Python needs no semicolon.'],
        ['String ' + v + ' = reader.readline();', small], ['String ' + v + ' = reader.readLine()', SEMI51],
        ['reader.readline()', 'Keep the line that the reader gives: `' + v + ' = ...`'], ['reader.readLine();', 'Keep the line that the reader gives: `' + v + ' = ...`'], [v + ' = reader.read()', 'That reads all that is left of the file, not one line.'],
        [v + ' = readline()', 'Say whose line: the reader\'s.'], [v + ' = reader.nextLine();', 'That is the call of a `Scanner`. This reader is a `BufferedReader`: `readLine()`.'],
        [v + ' = input()', 'That waits for the keyboard. The line comes from the file, so ask the reader.'], [v + ' = reader.readlines()', 'With an s, that gives all the lines that are left, as a list.'],
        [v + ' = writer.readline()', 'A writer cannot read. Ask the reader.'], [v + ' = reader.readline', 'A call needs its brackets: `()`.']] };
    },
    writeNumber: function (f, v) {
      var py = 'writer.write(str(' + v + ') + "\\n")', jv = 'writer.write(' + v + ' + "\\n");';
      return { say: 'write the number in `' + v + '`, and a line end', py: py, jv: jv, forms: quotes51(py).concat(quotes51('writer.write(f"{' + v + '}\\n")'), [jv]), wrong: [
        ['writer.write(' + v + ' + "\\n")', 'In Python, `write` takes text only, so the number needs `str( )`. ' + SEMI51],
        ['writer.write(str(' + v + ') + "\\n");', 'Java has no `str( )`: it joins a number to text by itself. Python needs no semicolon.'],
        ['writer.write(' + v + ')', 'The line end is missing. And `write` takes text: in Python `str(' + v + ') + "\\n"`, in Java `' + v + ' + "\\n"`.'], ['writer.write(str(' + v + '))', 'The line end is missing: add `"\\n"`.'],
        ['writer.write("' + v + '\\n")', 'In quotes, `' + v + '` is ' + many(v.length, 'letter', 'letters') + ' and not the number that the variable holds.'], ['print(' + v + ')', 'That writes to the screen. The file needs `writer.write`.'],
        ['writer.write(str(' + v + ') + "/n")', SLASH51], ['writer.write(' + v + ' + "/n")', SLASH51], ['writer.write(str(' + v + ') + \\n)', 'The line end is text, so it needs its quotes: `"\\n"`.'],
        ['writer.write(' + v + ', "\\n")', '`write` takes one text. Join the two with `+`.'], ['writer.write(str(' + v + '), "\\n")', '`write` takes one text. Join the two with `+`.']],
        // in Java, single quotes make a character, and a number plus a character is a number
        last: [['writer.write(' + v + " + '\\n');", 'In Java, `\'\\n\'` in single quotes is one character, and a number plus a character is a number. Use double quotes: `"\\n"`.']] };
    },
    writeText: function (f, v) {
      var py = 'writer.write(' + v + ' + "\\n")', jv = 'writer.write(' + v + ' + "\\n");';
      return { say: 'write the text in `' + v + '`, and a line end', py: py, jv: jv,
        forms: quotes51(py).concat(quotes51('writer.write(f"{' + v + '}\\n")'), quotes51('writer.write(str(' + v + ') + "\\n")'), [jv, 'writer.write(' + v + " + '\\n');"]), wrong: [
          ['writer.write(' + v + ')', 'The line end is missing: add `"\\n"`.'], ['writer.write("' + v + '\\n")', 'In quotes, `' + v + '` is ' + many(v.length, 'letter', 'letters') + ' and not the text that the variable holds.'],
          ['print(' + v + ')', 'That writes to the screen. The file needs `writer.write`.'], ['writer.write(' + v + ' + "/n")', SLASH51], ['writer.write(' + v + ' + \\n)', 'The line end is text, so it needs its quotes: `"\\n"`.'],
          ['writer.write(' + v + ', "\\n")', '`write` takes one text. Join the two with `+`.'], ['reader.write(' + v + ' + "\\n")', 'A reader cannot write. Give the text to the writer.']] };
    },
    closeWriter: function () {
      return { say: 'close the writer', py: 'writer.close()', jv: 'writer.close();', forms: ['writer.close()', 'writer.close();'], wrong: [
        ['writer.close', 'A call needs its brackets: `()`.'], ['close(writer)', '`close` belongs to the writer: `writer.close()`.'], ['reader.close()', 'The sentence asks to close the writer.'], ['reader.close();', 'The sentence asks to close the writer.'],
        ['close()', 'Say what to close: `writer.close()`.'], ['writer.end()', 'The call is named `close`.'], ['writer.stop()', 'The call is named `close`.']] };
    },
    closeReader: function () {
      return { say: 'close the reader', py: 'reader.close()', jv: 'reader.close();', forms: ['reader.close()', 'reader.close();'], wrong: [
        ['reader.close', 'A call needs its brackets: `()`.'], ['close(reader)', '`close` belongs to the reader: `reader.close()`.'], ['writer.close()', 'The sentence asks to close the reader.'], ['writer.close();', 'The sentence asks to close the reader.'],
        ['close()', 'Say what to close: `reader.close()`.'], ['reader.end()', 'The call is named `close`.'], ['reader.stop()', 'The call is named `close`.']] };
    }
  };
  var SETS51 = [['openWrite', 'writeNumber', 'closeWriter'], ['openRead', 'read', 'closeReader'], ['openAdd', 'writeText', 'closeWriter'], ['read', 'openWrite', 'writeText'], ['openAdd', 'writeNumber', 'closeWriter'], ['openRead', 'read', 'writeNumber']];
  kind('B2.5.1', {
    id: 'say', q: 10, land: 3, form: 'Translate', tag: 'the notation', keeps: 'open, read, write and close', of: 36,
    make: function (r, n) {
      var set = SETS51[(n - 1) % SETS51.length], file = FILES51[(n - 1 + Math.floor((n - 1) / SETS51.length)) % FILES51.length], number = r.pick(NUMBERS51), texts = r.sample(TEXTS51, 2);
      var name = function (what) { return what === 'writeNumber' ? number : what === 'read' ? texts[0] : texts[1]; };   // the line that is read and the text that is written have names of their own
      var lines = set.map(function (what) { return SAY51[what](file, name(what)); });
      var blanks = sameWidth(lines.map(function (s) { var f = typedCode(s.say, s.forms, (s.last || []).concat(either51(s.wrong)), s.py + ' (Python) or ' + s.jv + ' (Java)'); f.alone = true; return f; }));   // each sentence is a line of its own, not one program
      return {
        spec: { lines: set.map(function (what) { return [what, file, name(what)]; }) },
        stem: [P('Write one line of code for each sentence, in your language. A reader is kept in `reader` and a writer in `writer`, as in the worked program. In Java the reader is a `BufferedReader` and the writer a `FileWriter`. Capital letters count, as they do in a program. Extra spaces do not.')],
        parts: [part('One line of code for each sentence', blanks.map(function (f) { return [f]; }),
          { show: [TABLE(['the sentence', 'Python', 'Java'], lines.map(function (s) { return [s.say, '`' + s.py + '`', '`' + s.jv + '`']; }), null, true)] })]
      };
    }
  });

  // ===================== B1.1.1 Writing a problem specification =====================
  // This unit prints no code. Each answer comes from the few lines of JavaScript beside its kind, and
  // tools/fresh_answers.py works it out again with code/trolley_model.py, the model that the unit's pages were made from.
  var WEEK111 = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var ESTATE111 = ['11', '12', '13', '14', '15', '16', '17', '18'];   // the eight blocks of the estate in the story
  function two111(n) { return ('0' + n).slice(-2); }
  function money111(cents) { return '$' + nf(Math.floor(cents / 100)) + '.' + two111(cents % 100); }   // $1,020.50
  function count111(a, test) { return a.filter(test).length; }
  function most111(a) { return Math.max.apply(null, a); }
  function and111(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }   // A, B and F

  // ----- question 1: two weeks of counts with one average
  function week111(r, shape, k) { // seven counts at 07:00 that add up to 7k
    var a = [k, k, k, k, k, k, k], days = r.shuffle(range(0, 7)), total = 7 * k, rest, high;
    if (shape === 'steady') {                      // every morning is near the average
      a[days[0]] += 1; a[days[1]] -= 1;
      if (r.bool()) { a[days[2]] += 1; a[days[3]] -= 1; }
      return a;
    }
    a = [0, 0, 0, 0, 0, 0, 0];
    if (shape === 'peak') {                        // one morning has nearly all of them
      rest = r.int(1, k + 1);
      if (rest >= 2 && (k === 1 || r.bool())) { a[days[1]] = 1; a[days[2]] = rest - 1; } else a[days[1]] = rest;   // with an average of 1, a second morning of 2 would be a second busy morning
      a[days[0]] = total - rest;
      return a;
    }
    high = Math.ceil(total / 2) + r.int(0, 1);     // two mornings share most of them
    rest = r.int(0, k);
    a[days[0]] = high; a[days[1]] = total - high - rest; a[days[2]] = rest;
    return a;
  }
  function usual111(a) { // the count that comes most often, when one count does
    var best = [], times = 0;
    a.forEach(function (c) {
      var n = count111(a, function (x) { return x === c; });
      if (n > times) { best = [c]; times = n; } else if (n === times && best.indexOf(c) < 0) best.push(c);
    });
    return best.length === 1 ? best[0] : null;
  }
  function weekBlanks111(name, a) { // the four columns of one block
    var total = sum(a), average = total / 7, most = most111(a), none = count111(a, function (c) { return c === 0; });
    var ones = count111(a, function (c) { return c === 1; }), usual = usual111(a), at = 'For ' + name + ', ';
    return [
      num(name + ': total', total, [[most, at + 'that is the count of one morning. Add all seven counts.'], [7, at + 'that is the number of mornings. Add the seven counts.']]),
      num(name + ': average', average, [[total, at + 'that is the total. An average shares it out over the mornings.'],
        [most, at + 'that is one morning alone. Share the total of the week out over the 7 mornings.'],
        [usual, at + usual + ' is the count that comes most often. An average shares the total out over all the mornings.']]),
      num(name + ': most on one morning', most, [[total, at + 'that is the whole week. Which single morning had the most?'], [average, at + 'that is the average. The column asks for the largest count of one morning.']]),
      num(name + ': mornings with none', none, [[7 - none, at + 'that is the number of mornings with trolleys. The column asks for the mornings with none.'],
        [ones ? none + ones : null, at + 'read the row again, morning by morning. Is every small count a 0?']])
    ];
  }
  kind('B1.1.1', {
    id: 'spread', q: 1, land: 1, form: 'Compare', tag: 'the spread', keeps: 'the average, and the grumble', of: 60,
    make: function (r) {
      var shapes, k, rows, tops, top, ok;
      do {
        shapes = r.shuffle(r.pick([['steady', 'peak'], ['steady', 'two'], ['peak', 'two'], ['steady', 'peak']]));
        k = r.pick([1, 2, 2, 3, 3]);
        rows = shapes.map(function (shape) { return week111(r, shape, k); });
        tops = rows.map(most111);
        top = tops[0] > tops[1] ? 0 : 1;
        ok = tops[0] !== tops[1] && count111(rows[top], function (c) { return c === tops[top]; }) === 1 && shapes.every(function (shape, i) {
          var down = sorted(rows[i]).reverse();   // a week with two busy mornings: the second one must stand out too
          return shape !== 'two' || (down[1] < down[0] && down[1] > down[2] && down[1] >= 2);
        });
      } while (!ok);
      var names = sorted(r.sample([0, 1, 2, 3, 5, 6, 7], 2)).map(function (i) { return 'Blk ' + ESTATE111[i]; });   // not Blk 15: the card is about that block
      var other = 1 - top, day = rows[top].indexOf(tops[top]), otherDay = rows[other].indexOf(tops[other]), says = r.int(0, 1);
      var none = count111(rows[says], function (c) { return c === 0; }), ones = count111(rows[says], function (c) { return c === 1; });
      var hides = { steady: none ? 'a few trolleys stand there on most mornings' : 'a few trolleys stand there morning after morning', peak: 'the trouble comes on one morning of the week', two: 'the trouble comes on two mornings of the week' };
      return {
        spec: { blocks: names.map(function (n) { return n.slice(4); }), rows: rows, says: names[says].slice(4) },
        stem: [
          P('Two other blocks have the same grumble in their chats: “Trolleys everywhere!” A resident of each block counts at 07:00 for one week. The van clears every trolley at 08:00, so each count is what one day left behind.'),
          TABLE(['the morning', names[0], names[1]], WEEK111.map(function (d, i) { return [d, String(rows[0][i]), String(rows[1][i])]; }))
        ],
        parts: [
          part('For each block: the total, the average, the most on one morning, and the number of mornings with none', [weekBlanks111(names[0], rows[0]), weekBlanks111(names[1], rows[1])],
            { rule: 'One mark for each block.', why: 'The two blocks have the same total and the same average. Only the last two numbers tell them apart.' }),
          part('The shop can send one early van a week, to one block on one morning: where it clears the most trolleys', [[
            pick('the block', names, names[top], [[names[other], 'The largest count at ' + names[other] + ' is ' + tops[other] + '. Is there a larger count in the table?']]),
            pick('the morning', WEEK111, WEEK111[day], WEEK111.map(function (d, i) {
              return [d, i === otherDay ? 'That is the morning with the most trolleys at ' + names[other] + '. One count at the other block is larger.'
                : Math.max(rows[0][i], rows[1][i]) === 0 ? 'On ' + d + ' morning no trolley stood at either block. Look for the largest count in the table.'
                  : 'On ' + d + ' morning neither block had more than ' + many(Math.max(rows[0][i], rows[1][i]), 'trolley', 'trolleys') + '. One count in the table is larger.'];
            }))
          ]], { why: 'On ' + WEEK111[day] + ' morning ' + tops[top] + ' of the ' + 7 * k + ' trolleys of the week stand at ' + names[top] + '. No other count in the table is as large.' }),
          part('The two numbers that the problem statement for ' + names[says] + ' needs', [[
            num('mornings out of 7 with no trolley at the void deck', none, [[7 - none, 'That is the number of mornings with trolleys. The statement counts the mornings with none.'],
              [ones ? none + ones : null, 'Read the row of ' + names[says] + ' again, morning by morning. Is every small count a 0?']]),
            num('trolleys on the busiest morning', tops[says], [[7 * k, 'That is the total of the week. The statement asks for one morning alone.'], [k, 'That is the average. The statement asks for the busiest morning.']])
          ]], { why: 'The statement now says what the average hides: at ' + names[says] + ' ' + hides[shapes[says]] + '.' })
        ]
      };
    }
  });

  // ----- question 2: lines of a card, and the piece that each has lost
  var PARTS111 = ['Goal', 'Constraint', 'Output', 'Criterion'];
  var PART_A111 = { Goal: 'a goal', Constraint: 'a constraint', Output: 'an output', Criterion: 'a criterion' };
  var LOST111 = ['a number', 'a unit', 'a date', 'a reader', 'nothing'];
  // whole: the line as the committee wrote it. bite: the line without one piece, and the vague word that stands in its place.
  // has: the pieces of the whole line, for the hints. no: why the line never needed a piece. The lines stand in the order of the card
  var LINES111 = [
    { part: 'Goal', whole: 'From 1 March 2027, at least 9 of every 10 trolleys are back at the shop by 09:00.',
      bite: { number: ['From 1 March 2027, most trolleys are back at the shop by 09:00.', 'most'], date: ['Before long, at least 9 of every 10 trolleys are back at the shop by 09:00.', 'before long'] },
      has: { number: '9 of every 10', unit: 'trolleys', date: 'from 1 March 2027' } },
    { part: 'Goal', whole: 'By 1 June 2027, at most 3 trolleys stand at Blk 16 at 07:00.',
      bite: { number: ['By 1 June 2027, few trolleys stand at Blk 16 at 07:00.', 'few'], unit: ['By 1 June 2027, at most 3 stand at Blk 16 at 07:00.'], date: ['One day, at most 3 trolleys stand at Blk 16 at 07:00.', 'one day'] },
      has: { number: '3', unit: 'trolleys', date: 'by 1 June 2027' } },
    { part: 'Goal', whole: 'By 1 March 2027, the van\'s round of the estate takes at most 40 minutes.',
      bite: { number: ['By 1 March 2027, the van\'s round of the estate takes only a few minutes.', 'a few'], unit: ['By 1 March 2027, the van\'s round of the estate takes at most 40.'], date: ['Before long, the van\'s round of the estate takes at most 40 minutes.', 'before long'] },
      has: { number: '40', unit: 'minutes', date: 'by 1 March 2027' } },
    { part: 'Constraint', whole: 'The trial at Blk 15 must end by 31 January 2027.',
      bite: { date: ['The trial at Blk 15 must end soon.', 'soon'] },
      has: { date: 'by 31 January 2027' }, no: { number: 'no count is missing. The rule is about a day.', unit: 'it has no number, so no unit is missing.' } },
    { part: 'Constraint', whole: 'After the first year, the shop pays at most $600 a year.',
      bite: { number: ['After the first year, the shop pays only a few dollars a year.', 'a few'], unit: ['After the first year, the shop pays at most 600 a year.'] },
      has: { number: '600', unit: 'dollars', date: 'after the first year' } },
    { part: 'Constraint', whole: 'A report takes at most 4 taps on a phone.',
      bite: { number: ['A report takes only a few taps on a phone.', 'a few'], unit: ['A report takes at most 4 on a phone.'] },
      has: { number: '4', unit: 'taps' }, no: { date: 'the rule holds for every report, on every day. No date is missing.' } },
    { part: 'Output', whole: 'For the cleaners, every evening: a list of the blocks with more than 5 trolleys.',
      bite: { reader: ['Every evening: a list of the blocks with more than 5 trolleys.'], number: ['For the cleaners, every evening: a list of the blocks with many trolleys.', 'many'], unit: ['For the cleaners, every evening: a list of the blocks with more than 5.'] },
      has: { number: '5', unit: 'trolleys', date: 'every evening', reader: 'the cleaners' } },
    { part: 'Output', whole: 'For the committee, on the first day of each month: the number of reports from each block.',
      bite: { reader: ['On the first day of each month: the number of reports from each block.'], date: ['For the committee, from time to time: the number of reports from each block.', 'from time to time'] },
      has: { date: 'on the first day of each month', reader: 'the committee' },
      no: { number: 'it sets no target, so no number is missing. It promises counts to read.', unit: 'it names what is counted: reports. No unit is missing.' } },
    { part: 'Output', whole: 'For the driver, at 06:00: a map of the estate with the count at each block.',
      bite: { reader: ['At 06:00: a map of the estate with the count at each block.'] },
      has: { date: 'at 06:00', reader: 'the driver' }, no: { number: 'it promises a map and sets no target. No number is missing.', unit: 'it has no number, so no unit is missing.' } },
    { part: 'Criterion', whole: 'A new user sends a report in under 20 seconds.',
      bite: { number: ['A new user sends a report in a few seconds.', 'a few'], unit: ['A new user sends a report in under 20.'] },
      has: { number: '20', unit: 'seconds' }, no: { date: 'it can be checked on any day: time a new user. No date is missing.' } },
    { part: 'Criterion', whole: 'The list is right, give or take 1 trolley a block.',
      bite: { number: ['The list is right, give or take a few trolleys a block.', 'a few'], unit: ['The list is right, give or take 1 a block.'] },
      has: { number: '1', unit: 'trolleys' }, no: { date: 'it must hold every morning, so no date is missing.' } },
    { part: 'Criterion', whole: 'In March 2027, at least 8 of 10 residents who are asked say that the ramp is clear.',
      bite: { number: ['In March 2027, most residents who are asked say that the ramp is clear.', 'most'], date: ['Some day, at least 8 of 10 residents who are asked say that the ramp is clear.', 'some day'] },
      has: { number: '8 of 10', unit: 'residents', date: 'in March 2027' } }
  ];
  kind('B1.1.1', {
    id: 'lost', q: 2, p: 'a', land: 1, form: 'Sabo', tag: 'the bug', keeps: 'the trolley problem', bug: true, of: 60,
    make: function (r) {
      var all = range(0, LINES111.length), at, truths;
      do {   // one line of each part of the card and a fifth line, with one or two of them whole
        at = PARTS111.map(function (p) { return r.pick(all.filter(function (i) { return LINES111[i].part === p; })); });
        at.push(r.pick(all.filter(function (i) { return at.indexOf(i) < 0; })));
        at = sorted(at);
        var whole = r.sample(range(0, 5), r.bool(0.6) ? 1 : 2);
        truths = at.map(function (i, n) { return whole.indexOf(n) >= 0 ? 'nothing' : 'a ' + r.pick(Object.keys(LINES111[i].bite)); });
      } while (truths.filter(function (t, i) { return t !== 'nothing' && truths.indexOf(t) === i; }).length < 2);
      var shown = at.map(function (i, n) { return truths[n] === 'nothing' ? LINES111[i].whole : LINES111[i].bite[truths[n].slice(2)][0]; });
      var fields = at.map(function (i, n) {
        var line = LINES111[i], truth = truths[n], here = 'Line ' + (n + 1), vague = truth === 'nothing' ? '' : line.bite[truth.slice(2)][1];
        var twins = count111(at, function (j) { return LINES111[j].part === line.part; }) > 1;
        var tail = truth === 'a number' ? ' Which word in it could nobody count?' : truth === 'a date' ? ' What would you ask the committee about “' + vague + '”?' : '';
        var wrong = ['number', 'unit', 'date', 'reader'].map(function (w) {
          var say;
          if (w === 'reader') say = line.part === 'Output' ? here + ' names its reader: ' + line.has.reader + '.' : here + ' is ' + PART_A111[line.part] + '. Only a line about an output names its reader.';
          else if (line.has[w]) say = here + (w === 'date' ? ' says when: ' : ' has its ' + w + ': ') + line.has[w] + '.';
          else say = here + ': ' + line.no[w];
          if (truth === 'a unit' && w === 'number') say += ' What is it ' + line.has.number + ' of?';
          return ['a ' + w, say + tail];
        });
        wrong.push(['nothing', truth === 'a number' ? here + ': two people could count and still disagree about “' + vague + '”.'
          : truth === 'a unit' ? here + ': ' + line.has.number + ' of what? The line does not say.'
            : truth === 'a date' ? here + ': next week and next year can both be called “' + vague + '”.'
              : here + ' says when and what. What else does a line about an output say?']);
        return pick('line ' + (n + 1) + ', ' + (twins ? PART_A111[line.part] : 'the ' + line.part.toLowerCase()), LOST111, truth, wrong);
      });
      return {
        spec: { lines: at.map(function (i, n) { return [LINES111[i].part, shown[n]]; }) },
        stem: [
          P('The committee adds five lines to the card. The gecko has bitten a piece off some of them: a number, a unit, a date or a reader. The same piece may be gone from more than one line, and a line may be whole.'),
          TABLE(['line', 'part', 'the line'], at.map(function (i, n) { return [String(n + 1), LINES111[i].part, shown[n]]; }))
        ],
        parts: [part('What each of the five lines has lost', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for lines 1 to 3, and one for lines 4 and 5.',
          show: [TABLE(['line', 'before the gecko came'], at.map(function (i, n) { return [String(n + 1), LINES111[i].whole]; }))],
          why: 'A number that nobody could count, a number without its unit and a day that never comes cannot be checked. An output without a reader is written for nobody.'
        })]
      };
    }
  });

  // ----- question 3: reports at the gate of the program
  var INPUTS111 = ['block', 'count', 'date', 'time'];
  // [the value, why the program refuses it, the kind of fault: outside what the card allows, not the card's form, or a thing that does not exist]
  var BAD111 = {
    block: ['19', '10', '20', '9', '21', '7', '81', '51'].map(function (b) { return [b, 'the estate has no block `' + b + '`', 'range']; }),
    count: [['0', 'the count `0` is below 1', 'range'], ['41', 'the count `41` is above 40', 'range'], ['45', 'the count `45` is above 40', 'range'], ['50', 'the count `50` is above 40', 'range'],
      ['100', 'the count `100` is above 40', 'range'], ['-3', 'the count `-3` is below 1', 'range'], ['2.5', '`2.5` is not a whole number', 'form'], ['1.5', '`1.5` is not a whole number', 'form'],
      ['six', '`six` is a word, and the card asks for a whole number', 'form'], ['ten', '`ten` is a word, and the card asks for a whole number', 'form']],
    date: [['2026-11-31', 'November has 30 days, so `2026-11-31` is no date', 'exist'], ['2026-04-31', 'April has 30 days, so `2026-04-31` is no date', 'exist'], ['2026-06-31', 'June has 30 days, so `2026-06-31` is no date', 'exist'],
      ['2026-09-31', 'September has 30 days, so `2026-09-31` is no date', 'exist'], ['2026-02-30', 'February never has 30 days, so `2026-02-30` is no date', 'exist'],
      ['2027-02-29', '2027 is not a leap year, so `2027-02-29` is no date', 'exist'], ['2026-13-01', 'a year has 12 months, so `2026-13-01` is no date', 'exist'],
      ['02-11-2026', '`02-11-2026` is not in the form `YYYY-MM-DD`', 'form'], ['14-12-2026', '`14-12-2026` is not in the form `YYYY-MM-DD`', 'form'], ['2026/11/02', '`2026/11/02` is not in the form `YYYY-MM-DD`', 'form'],
      ['2026-11-2', '`2026-11-2` is not in the form `YYYY-MM-DD`: the day needs two digits', 'form']],
    time: [['7.05pm', '`7.05pm` is not in the form `HH:MM`', 'form'], ['6.55am', '`6.55am` is not in the form `HH:MM`', 'form'], ['19.05', '`19.05` is not in the form `HH:MM`', 'form'], ['0705', '`0705` is not in the form `HH:MM`', 'form'],
      ['7:05', '`7:05` is not in the form `HH:MM`: the hour needs two digits', 'form'], ['25:10', 'a day has the hours 00 to 23, so `25:10` is no time', 'exist'], ['24:30', 'a day has the hours 00 to 23, so `24:30` is no time', 'exist'],
      ['07:60', 'an hour has the minutes 00 to 59, so `07:60` is no time', 'exist'], ['23:61', 'an hour has the minutes 00 to 59, so `23:61` is no time', 'exist']]
  };
  // values at the edge of what the card allows: [the input, the value, why the card takes it]
  var EDGE111 = [['count', '40', '40 is the top of the range, and the range takes it in.'], ['count', '1', '1 is the bottom of the range, and the range takes it in.'],
    ['date', '2028-02-29', '2028 is a leap year, so `2028-02-29` is a real day. The card sets no latest day.'], ['date', '2026-12-31', 'December has 31 days, so `2026-12-31` is a real day.'],
    ['time', '00:00', '`00:00` is midnight on the 24-hour clock, in the form `HH:MM`.'], ['time', '23:59', '`23:59` is the last minute of the day, in the form `HH:MM`.'],
    ['time', '03:10', 'The card sets a form for the time, not an hour of the day. `03:10` is in that form.']];
  var MISSED111 = { form: 'a person can read all four inputs. The program compares each one with the form that the card sets.',
    range: 'every input has the right form. One value is outside what the card allows.', exist: 'every input is in the right form. A form can still hold something that does not exist.' };
  function good111(r, input) { // a value that obeys the card, far from every edge
    if (input === 'block') return r.pick(ESTATE111);
    if (input === 'count') return String(r.int(2, 39));
    if (input === 'date') return r.pick(['2026-11-', '2026-12-', '2027-01-']) + two111(r.int(1, 30));
    return two111(r.int(5, 22)) + ':' + two111(r.int(0, 59));
  }
  function fine111(input, v) { // why a good value is good
    return input === 'block' ? '`' + v + '` is one of the eight blocks of the card.' : input === 'count' ? '`' + v + '` is a whole number from 1 to 40.'
      : input === 'date' ? '`' + v + '` is a real day, in the form `YYYY-MM-DD`.' : '`' + v + '` is a time on the 24-hour clock, in the form `HH:MM`.';
  }
  kind('B1.1.1', {
    id: 'gate', q: 3, p: 'a', land: 1, form: 'Can or not?', tag: 'the test', keeps: 'the input lines of the card', of: 60,
    make: function (r) {
      var bad = r.pick([3, 4, 4]), order = r.shuffle(INPUTS111), broken, pool = {}, edges = r.shuffle(EDGE111), plans, i;
      if (bad === 4) broken = r.bool() ? order : order.slice(0, 3).concat([order[r.int(0, 2)]]);   // an input may break two reports
      else broken = r.bool(0.6) ? order.slice(0, 3) : [order[0], order[1], order[r.int(0, 1)]];
      INPUTS111.forEach(function (k) { pool[k] = r.shuffle(BAD111[k]); });
      plans = broken.map(function (k) { return { bad: k }; });
      for (i = 0; i < 6 - bad; i++) plans.push({ edge: i === 0 || r.bool(0.4) });   // an accepted report may hold a value at the edge of its range
      plans = r.shuffle(plans);
      var reports = plans.map(function (plan, n) {
        var vals = {}, edgeSay = {}, fault = null, edge, here = 'Report ' + (n + 1) + ': ';
        INPUTS111.forEach(function (k) { vals[k] = good111(r, k); });
        if (plan.bad) { fault = pool[plan.bad].pop(); vals[plan.bad] = fault[0]; }
        if (plan.edge || (plan.bad && r.bool(0.25))) {
          edge = edges.filter(function (e) { return e[0] !== plan.bad; })[0];
          edges.splice(edges.indexOf(edge), 1);
          vals[edge[0]] = edge[1]; edgeSay[edge[0]] = edge[2];
        }
        var wrong = INPUTS111.map(function (k) { return ['refused: ' + k, here + (edgeSay[k] || fine111(k, vals[k]))]; });
        if (fault) wrong.push(['accepted', here + MISSED111[fault[2]]]);
        var row = INPUTS111.map(function (k) { return vals[k]; });
        return { row: row, shows: fault ? 'refused: ' + fault[1] : 'accepted',
          f: pick('report ' + (n + 1) + ': `' + row.join('` `') + '`', ['accepted', 'refused: block', 'refused: count', 'refused: date', 'refused: time'], fault ? 'refused: ' + plan.bad : 'accepted', wrong) };
      });
      var fields = reports.map(function (x) { return x.f; });
      return {
        spec: { reports: reports.map(function (x) { return x.row; }) },
        stem: [
          P('Part 4 of the card: a report has four inputs. `block`: one of ' + ESTATE111.join(', ') + '. `count`: a whole number from 1 to 40. `date`: `YYYY-MM-DD`. `time`: `HH:MM`, on the 24-hour clock.'),
          P('Six reports reach the program. It accepts a report only when all four inputs obey the card. Choose for each report: accepted, or the one input that breaks the card.')
        ],
        parts: [part('Accepted or refused, and the input that breaks the card', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for reports 1 to 3, and one for reports 4 to 6.',
          show: [TABLE(['report', 'the program'], reports.map(function (x, n) { return [String(n + 1), x.shows]; }))],
          why: 'One input that breaks the card is enough to refuse a report, even when a person can read it. A value at the edge of its range obeys the card.'
        })]
      };
    }
  });

  // ----- question 4: six ideas and three rules
  // [letter, the idea, an extra step for customers, keeps personal data, the lowest and the highest first-year cost, the step between two costs]
  var IDEAS111 = [
    ['A', 'Residents report trolleys in the estate\'s app.', false, false, 200, 900, 20],
    ['B', 'A tracker tag on each of the shop\'s 60 trolleys.', false, false, 2400, 3000, 100],
    ['C', 'A camera films each void deck and counts trolleys.', false, true, 3000, 4500, 100],
    ['D', 'Customers register before they take a trolley.', true, true, 300, 900, 20],
    ['E', 'Volunteers photograph whoever leaves a trolley.', false, true, 0, 0, 20],
    ['F', 'Cleaners send a count from each block at 06:00.', false, false, 200, 900, 20]
  ];
  var COLUMN111 = { money: 'first-year cost', step: 'extra step for customers?', data: 'keeps personal data?' };
  kind('B1.1.1', {
    id: 'rules', q: 4, land: 2, form: 'Predict', tag: 'the rules', keeps: 'six ideas on the table', of: 60,
    make: function (r) {
      var six = range(0, 6), costs, order, limit, changed, low, high, ok;
      var obeys = function (i, rule, lim) { return rule === 'money' ? costs[i] <= lim : rule === 'step' ? !IDEAS111[i][2] : !IDEAS111[i][3]; };
      var left = function (rules, lim) { return six.filter(function (i) { return rules.every(function (rule) { return obeys(i, rule, lim); }); }); };
      do {
        costs = IDEAS111.map(function (idea) { return idea[4] + idea[6] * r.int(0, (idea[5] - idea[4]) / idea[6]); });
        order = r.shuffle(['money', 'step', 'data']);
        limit = r.bool(0.35) ? costs[r.pick([0, 1, 3, 5])] : r.pick([300, 450, 550, 700, 1000, 2000, 2500, 2800, 3500, 5000]);   // at times the limit is the cost of an idea: "at most" takes it in
        low = Math.min(costs[0], costs[5]); high = Math.max(costs[0], costs[5]);   // A, B and F obey the two rules that are not about money
        changed = r.pick([low - 50, low, 10 * Math.round((low + high) / 20), high, 1500, costs[1], costs[1] + 500]);
        ok = left(order, limit).length >= 1 && changed !== limit && !(limit === 2000 && order[0] === 'money' && order[1] === 'step');   // the last one is the printed question
      } while (!ok);
      var text = { money: 'the shop pays at most $' + nf(limit) + ' in the first year', step: 'a customer who returns a trolley has nothing extra to do', data: 'no personal data is kept' };
      var short = { money: 'at most $' + nf(limit), step: 'no extra step', data: 'no personal data' };
      var stage = [1, 2, 3].map(function (n) { return left(order.slice(0, n), limit); }), n1 = stage[0].length, n2 = stage[1].length, n3 = stage[2].length;
      var out2 = six.length - left([order[1]], limit).length, out3 = six.length - left([order[2]], limit).length;   // what rules 2 and 3 cross out when each stands alone
      var letters = function (list) { return list.map(function (i) { return IDEAS111[i][0]; }); };
      var exact = function (list, lim) { return count111(list, function (i) { return costs[i] === lim; }); };   // ideas that cost exactly the limit
      var takesIn = function (lim) { return '“At most $' + nf(lim) + '” takes in $' + nf(lim) + ' itself. An idea that costs exactly $' + nf(lim) + ' obeys the rule.'; };
      var money = order.indexOf('money');   // the stage at which the money rule comes in
      var again = 'An idea that is crossed out already cannot be crossed out again. Count the ideas that are still left.';
      var after = [
        num('after rule 1', n1, [[money === 0 && exact(stage[0], limit) ? n1 - exact(stage[0], limit) : null, takesIn(limit)],
          [6 - n1, 'That is the number of ideas that rule 1 crosses out. The blank asks how many are left.']]),
        num('after rules 1 and 2', n2, [[money === 1 && exact(stage[1], limit) ? n2 - exact(stage[1], limit) : null, takesIn(limit)],
          [6 - out2, 'Rule 1 still holds. The ideas that it crossed out stay crossed out when rule 2 comes.'],
          [n1, 'Look down the column “' + COLUMN111[order[1]] + '”. Does rule 2 cross out an idea that is still left?'], [n1 - out2 >= 0 ? n1 - out2 : null, again]]),
        num('after all three', n3, [[money === 2 && exact(stage[2], limit) ? n3 - exact(stage[2], limit) : null, takesIn(limit)],
          [n2, 'Look at the column “' + COLUMN111[order[2]] + '” for each idea that is still left.'], [6 - n3, 'That is the number of ideas crossed out. The blank asks how many are left.'],
          [n2 - out3 >= 0 ? n2 - out3 : null, again]])
      ];
      var keep = seq('the letters of the ideas that are left', letters(stage[2]), [[letters(stage[1]), 'Rule 3 has not been used yet.'],
        [letters(six.filter(function (i) { return stage[2].indexOf(i) < 0; })), 'Those are the ideas that are crossed out. The blank asks for the ideas that are left.']]);
      keep.set = true;
      var then = left(order, changed), paid = count111(six, function (i) { return costs[i] <= changed; });
      return {
        spec: { costs: costs, order: order, limit: limit, changed: changed, table: IDEAS111.map(function (idea, i) { return [idea[0], idea[1], '$' + nf(costs[i]), idea[2] ? 'yes' : 'no', idea[3] ? 'yes' : 'no']; }) },
        stem: [
          P('New quotes have come in for the six ideas, and the committee has written the three rules again. Every idea must obey all three. **Rule 1:** ' + text[order[0]] + '. **Rule 2:** ' + text[order[1]] + '. **Rule 3:** ' + text[order[2]] + '.'),
          TABLE(['idea', 'what it is', 'first-year cost', 'extra step for customers?', 'keeps personal data?'], IDEAS111.map(function (idea, i) { return [idea[0], idea[1], '$' + nf(costs[i]), idea[2] ? 'yes' : 'no', idea[3] ? 'yes' : 'no']; }), null, true)
        ],
        parts: [
          part('The number of ideas left, rule by rule', [[after[0]], [after[1], after[2]]], {
            rule: 'One mark for the number after rule 1, and one for the other two.',
            show: [TABLE(['rule', 'ideas left'], [1, 2, 3].map(function (n) { return [n + ': ' + short[order[n - 1]], letters(stage[n - 1]).join(', ')]; }))]
          }),
          part('The ideas that obey all three rules', [[keep]], { why: 'A rule fences the ideas in. It does not say which of the ideas that are left is the best.' }),
          part('With the limit of rule ' + (money + 1) + ' ' + (changed < limit ? 'cut' : 'raised') + ' to $' + nf(changed), [[
            num('ideas left', then.length, [[exact(then, changed) ? then.length - exact(then, changed) : null, takesIn(changed)],
              [n3, 'That was the answer with the limit at $' + nf(limit) + '. Check each cost against $' + nf(changed) + '.'],
              [paid, 'That many ideas cost at most $' + nf(changed) + '. Check them against the other two rules as well.']])
          ]], { why: then.length ? 'With the limit at $' + nf(changed) + ', ' + (then.length === 1 ? 'idea ' : 'ideas ') + and111(letters(then)) + (then.length === 1 ? ' is' : ' are') + ' left.'
            : 'Rules that leave no idea are a finding too: as it stands, the specification cannot be met.' })
        ]
      };
    }
  });

  // ----- question 5: one line of a card, read in three ways
  // how many reports of each sort: [yesterday before 06:00, yesterday from 06:00 on, today, two days ago]. The printed question is [0, 3, 2, 0]
  var SORTS111 = [[1, 2, 2, 0], [1, 1, 3, 0], [1, 3, 1, 0], [2, 1, 2, 0], [2, 2, 1, 0], [0, 2, 2, 1], [0, 1, 3, 1], [0, 3, 1, 1], [1, 1, 2, 1], [1, 2, 1, 1], [2, 1, 1, 1],
    [1, 2, 2, 1], [2, 2, 2, 0], [1, 3, 2, 0], [1, 2, 3, 0], [2, 2, 1, 1], [2, 1, 2, 1]];
  kind('B1.1.1', {
    id: 'lastday', q: 5, p: 'a', land: 2, form: 'Why like that?', tag: 'the reader', keeps: 'five reports and one morning', of: 60,
    make: function (r) {
      var sorts = r.pick(SORTS111), today = r.int(0, 6);   // 0: Monday 9 November 2026
      var dayName = function (back) { return WEEK111[(today - back + 7) % 7]; }, W = dayName(0), Y = dayName(1);
      var minutes = function (lo, hi, n) { return sorted(r.sample(range(lo / 5, hi / 5 + 1), n)).map(function (m) { return m * 5; }); };   // n times of day, in minutes, each on a multiple of 5
      var near = r.bool(0.6);   // reports close to 06:00 yesterday, on both sides of it
      var times = [
        near && sorts[0] ? minutes(5, 300, sorts[0] - 1).concat([r.pick([340, 345, 350, 355])]) : minutes(5, 355, sorts[0]),
        near ? [r.pick([365, 370, 375, 380])].concat(minutes(420, 1435, sorts[1] - 1)) : minutes(365, 1435, sorts[1]),
        minutes(5, 355, sorts[2]),
        minutes(480, 1435, sorts[3])
      ];
      var back = [1, 1, 0, 2], reports = [];
      [3, 0, 1, 2].forEach(function (s) {   // in the order of time: two days ago, yesterday, today
        times[s].forEach(function (m) {
          var hhmm = two111(Math.floor(m / 60)) + ':' + two111(m % 60);
          reports.push({ sort: s, count: r.int(1, 4), when: '2026-11-' + two111(9 + today - back[s]) + 'T' + hhmm, shown: dayName(back[s]) + ' ' + hhmm });
        });
      });
      var of = function (kinds) { return reports.filter(function (x) { return kinds.indexOf(x.sort) >= 0; }); };
      var n = function (kinds) { return of(kinds).length; }, t = function (kinds) { return sum(of(kinds).map(function (x) { return x.count; })); };
      var all = [0, 1, 2, 3], p1 = 'For programmer 1, ', p2 = 'For programmer 2, ', p3 = 'For programmer 3, ';
      var add = 'that is the number of reports. Add the trolleys that they count.';
      var old = 'a report sent before 06:00 on ' + Y + ' is more than 24 hours old.', cut = 'midnight does not cut the 24 hours. The reports sent after midnight are inside them too.';
      var reach = 'the last 24 hours reach back to 06:00 on ' + Y + ', not only to midnight.';
      var began = 'today began at midnight. Some of those reports were sent before that.', notToday = 'today is ' + W + '. Those reports were sent on ' + Y + '.';
      var early = 'yesterday began at midnight, not at 06:00. Look at the first reports of ' + Y + '.', notYet = 'yesterday was ' + Y + '. Those reports were sent on ' + W + '.';
      var ended = 'yesterday ended at midnight. The reports sent after it are not on this list.', twoDays = 'yesterday was ' + Y + '. A report of ' + dayName(2) + ' is two days old.';
      return {
        spec: { now: '2026-11-' + two111(9 + today) + 'T06:00', today: W, reports: reports.map(function (x) { return [x.when, x.count, x.shown]; }) },
        stem: [
          P('An earlier card said: “The driver\'s list at 06:00 shows the reports of the last day.” Three programmers read “the last day” in three ways: programmer 1 as the last 24 hours, programmer 2 as today\'s date, and programmer 3 as yesterday\'s date.'),
          P('It is now 06:00 on ' + W + ', with ' + ['', '', '', '', '', 'five', 'six'][reports.length] + ' reports.'),
          TABLE(['sent on', 'trolleys'], reports.map(function (x) { return [x.shown, String(x.count)]; }))
        ],
        parts: [part('What each programmer\'s list shows', [[
          num('programmer 1, the last 24 hours: reports', n([1, 2]), [[n(all), p1 + 'the 24 hours before 06:00 on ' + W + ' began at 06:00 on ' + Y + '. Not every report is that new.'], [n([0, 1]), p1 + cut], [n([2]), p1 + reach], [n([0, 1, 2]), p1 + old]]),
          num('programmer 1: trolleys', t([1, 2]), [[n([1, 2]), p1 + add], [t(all), p1 + old], [t([0, 1]), p1 + cut], [t([2]), p1 + reach], [t([0, 1, 2]), p1 + old]])
        ], [
          num('programmer 2, today\'s date: reports', n([2]), [[n([1, 2]), p2 + began], [n([0, 1]), p2 + notToday], [n(all), p2 + began]]),
          num('programmer 2: trolleys', t([2]), [[n([2]), p2 + add], [t([1, 2]), p2 + began], [t([0, 1]), p2 + notToday], [t(all), p2 + began]]),
          num('programmer 3, yesterday\'s date: reports', n([0, 1]), [[n([1]), p3 + early], [n([2]), p3 + notYet], [n([1, 2]), p3 + ended], [n([0, 1, 3]), p3 + twoDays], [n(all), p3 + ended]]),
          num('programmer 3: trolleys', t([0, 1]), [[n([0, 1]), p3 + add], [t([1]), p3 + early], [t([2]), p3 + notYet], [t([1, 2]), p3 + ended], [t([0, 1, 3]), p3 + twoDays], [t(all), p3 + ended]])
        ]], {
          rule: 'One mark for programmer 1, and one for programmers 2 and 3.',
          why: 'Programmer 1 takes every report from 06:00 on ' + Y + ' to 06:00 on ' + W + '. Programmer 2 takes those sent since midnight. Programmer 3 takes all of ' + Y + ', from midnight to midnight. One line, three programs, three lists.'
        })]
      };
    }
  });

  // ----- question 6: from an output back to its inputs
  var NEEDS111 = ['none of the four', 'block', 'count', 'date', 'time', 'block and count', 'block and date', 'block and time', 'count and date', 'count and time', 'date and time',
    'block, count and date', 'block, count and time', 'block, date and time', 'count, date and time', 'all four'];
  function needs111(inputs) { // the words of a choice: the inputs in the order of the card
    var a = INPUTS111.filter(function (k) { return inputs.indexOf(k) >= 0; });
    return a.length === 0 ? NEEDS111[0] : a.length === 4 ? 'all four' : and111(a);
  }
  // say: what the shop wants. needs: the inputs that make it. lack: a nudge towards a needed input. spare: why another input is not needed.
  // none: why no input of the card can make it. printed: a row of the printed question
  var WANTS111 = {
    blocktotal: { say: 'the total number of trolleys reported at each block', needs: ['block', 'count'], printed: true,
      lack: { block: 'the count says how many. Which input says where?', count: 'the block says where. Which input says how many trolleys?' },
      spare: { date: 'the total is over every date, so the date is not needed.', time: 'the total is over the whole day, so the time is not needed.' } },
    weekday: { say: 'the trolleys reported on each day of the week', needs: ['count', 'date'], printed: true,
      lack: { count: 'the date gives the day of the week. Which input says how many trolleys?', date: 'the count says how many. Which input gives the day of the week?' },
      spare: { block: 'the output adds up all the blocks, so the block is not needed.', time: 'the day of the week comes from the date. The time of day is not needed.' } },
    busyhour: { say: 'the hour of the day with the most reports', needs: ['time'], printed: true,
      lack: { time: 'which input says in which hour a report was sent?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', date: 'the hour of the day comes from the time. The date is not needed.' } },
    perdate: { say: 'the number of reports sent on each date', needs: ['date'],
      lack: { date: 'which input says on which date a report was sent?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', time: 'the output is for the whole date, whatever the time.' } },
    busyblock: { say: 'the block with the most reports', needs: ['block'],
      lack: { block: 'which input says where a report came from?' },
      spare: { count: 'the output counts reports, not trolleys. A report is one report, whatever its count.', date: 'the output is over every date, so the date is not needed.', time: 'the output is over the whole day, so the time is not needed.' } },
    largest: { say: 'the largest count in a single report', needs: ['count'],
      lack: { count: 'which input holds the number of trolleys of a report?' },
      spare: { block: 'the output looks at every report, wherever it came from.', date: 'the output looks at every report, whenever it was sent.', time: 'the output looks at every report, whenever it was sent.' } },
    early: { say: 'the total number of trolleys reported at each block before 07:00', needs: ['block', 'count', 'time'],
      lack: { block: 'which input says where the trolleys stand?', count: 'which input says how many trolleys?', time: 'which input says whether a report was sent before 07:00?' },
      spare: { date: 'the total is over every date, so the date is not needed.' } },
    late: { say: 'the number of reports sent after 22:00 on each date', needs: ['date', 'time'],
      lack: { date: 'which input says on which date a report was sent?', time: 'which input says whether a report was sent after 22:00?' },
      spare: { block: 'the output counts the reports of all the blocks together.', count: 'the output counts reports, not trolleys. A report is one report, whatever its count.' } },
    latest: { say: 'for each block, the date and the time of its latest report', needs: ['block', 'date', 'time'],
      lack: { block: 'which input says which block a report is about?', date: 'the latest report may be from another day. Which input says so?', time: 'two reports may come on one date. Which input says which is the later one?' },
      spare: { count: 'the output says when the latest report came, not how many trolleys it counted.' } },
    blockdate: { say: 'the total number of trolleys reported at each block on each date', needs: ['block', 'count', 'date'],
      lack: { block: 'which input says where the trolleys stand?', count: 'which input says how many trolleys?', date: 'which input says on which date a report was sent?' },
      spare: { time: 'the total is for the whole date, whatever the time.' } },
    hourly: { say: 'the number of trolleys reported in each hour of the day', needs: ['count', 'time'],
      lack: { count: 'the time gives the hour. Which input says how many trolleys?', time: 'the count says how many. Which input gives the hour of the day?' },
      spare: { block: 'the output adds up all the blocks, so the block is not needed.', date: 'the hour of the day comes from the time. The date is not needed.' } },
    full: { say: 'every report with a count above 20, shown in full', needs: ['block', 'count', 'date', 'time'],
      lack: { block: 'a report that is shown in full shows its block too.', count: 'which input says whether a report counts more than 20 trolleys?', date: 'a report that is shown in full shows its date too.', time: 'a report that is shown in full shows its time too.' },
      spare: {} },
    branch: { say: 'the branch of the shop that each trolley came from', needs: [], printed: true, none: '`block` is the block of flats where the trolley stands. No input says which branch it came from.' },
    sender: { say: 'the name of the person who sent each report', needs: [], none: 'a report has a block, a count, a date and a time. No input says who sent it, and the card keeps no personal data.' },
    owned: { say: 'the number of trolleys that the shop owns', needs: [], none: '`count` is the number of trolleys that somebody saw at one block. No input says how many the shop owns.' },
    reason: { say: 'the reason why each trolley was left at the block', needs: [], none: 'a report says where, how many and when. No input says why.' }
  };
  kind('B1.1.1', {
    id: 'needs', q: 6, p: 'a', land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the four inputs of the card', of: 60,
    make: function (r) {
      var ids = Object.keys(WANTS111), can = ids.filter(function (id) { return WANTS111[id].needs.length; }), cannot = ids.filter(function (id) { return !WANTS111[id].needs.length; }), chosen, none;
      do {   // four outputs. At most two of them are rows of the printed question, and they do not all need the same inputs
        none = r.pick([0, 1, 1, 1, 2]);
        chosen = r.shuffle(r.sample(can, 4 - none).concat(r.sample(cannot, none)));
      } while (count111(chosen, function (id) { return WANTS111[id].printed; }) > 2 || chosen.map(function (id) { return needs111(WANTS111[id].needs); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length < 3);
      var fields = chosen.map(function (id, n) {
        var want = WANTS111[id], here = 'Row ' + (n + 1) + ': ', right = needs111(want.needs);
        var wrong = NEEDS111.map(function (option, o) {
          var inputs = o === 0 ? [] : o === 15 ? INPUTS111 : INPUTS111.filter(function (k) { return option.indexOf(k) >= 0; });
          if (!want.needs.length) return [option, here + want.none];
          if (!inputs.length) return [option, here + 'the card can make this output. Start with what it counts or shows.'];
          var lack = want.needs.filter(function (k) { return inputs.indexOf(k) < 0; }), spare = inputs.filter(function (k) { return want.needs.indexOf(k) < 0; });
          if (lack.length > 1 && lack.length === want.needs.length) return [option, here + 'work backwards from the output. What does it count, and what does it sort the counts by?'];   // nothing of the choice is needed
          return [option, here + (lack.length ? want.lack[lack[0]] : want.spare[spare[0]])];
        });
        return pick('row ' + (n + 1) + ': ' + want.say, NEEDS111, right, wrong);
      });
      return {
        spec: { wants: chosen.map(function (id) { return [id, WANTS111[id].say]; }) },
        stem: [
          P('The shop asks for four more outputs. A report has four inputs: `block`, `count`, `date` and `time`. Work backwards: which inputs of the card make each output?'),
          P('Choose for each row every input that the output needs, and no other. If no input of the card can make the output, choose “none of the four”.')
        ],
        parts: [part('The inputs that each output is made from', [fields.slice(0, 2), fields.slice(2)], {
          rule: 'One mark for rows 1 and 2, and one for rows 3 and 4.',
          show: [TABLE(['the shop wants', 'made from'], chosen.map(function (id) {
            var a = WANTS111[id].needs;
            return [WANTS111[id].say, a.length ? and111(a.map(function (k) { return '`' + k + '`'; })) : 'none of the four inputs'];
          }), null, true)],
          why: 'Work backwards from each output: what must the program be given to make it? An input that the output never looks at is not needed.' + (none ? ' For an output that no input can make, the card needs one more input.' : '')
        })]
      };
    }
  });

  // ----- question 7: one week of counts and five wordings of "it worked"
  var VERDICTS111 = ['met', 'not met', 'cannot tell'];
  var FEEL111 = [['Residents are happier with their void deck.', 'residents are happier'], ['The driver likes the new list.', 'the driver likes the list'], ['The shop is pleased with the trial.', 'the shop is pleased']];
  kind('B1.1.1', {
    id: 'done', q: 7, land: 2, form: 'Compare', tag: 'the wording', keeps: 'one week of counts', of: 60,
    make: function (r) {
      var A, counts, before, lines, ok, i, days, moves;
      var line = function (w, n, m) { // one wording: its words, its short form, whether the week meets it, and the hints for a wrong verdict
        var total = sum(counts), top = most111(counts), zero = count111(counts, function (c) { return c === 0; }), calm = count111(counts, function (c) { return c <= n; }), feel;
        if (w === 'atmost') return { w: w, n: n, text: 'The average at 07:00 is at most ' + n + '.', label: 'the average is at most ' + n, met: A <= n,
          how: 'Work out the average of the week and compare it with ' + n + '.', edge: A === n ? '“at most ' + n + '” takes in ' + n + ' itself.' : '' };
        if (w === 'under') return { w: w, n: n, text: 'The average at 07:00 is under ' + n + '.', label: 'the average is under ' + n, met: A < n,
          how: 'Work out the average of the week and compare it with ' + n + '.', edge: A === n ? '“under ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'nomore') return { w: w, text: 'No morning has more than ' + many(n, 'trolley', 'trolleys') + ' at 07:00.', label: 'no morning has more than ' + n, met: top <= n,
          how: 'It is about every single morning, not about the average. Look for the largest count.', edge: top === n ? 'the largest count is ' + n + ', and “more than ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'fewer') return { w: w, text: 'There are fewer trolleys than before.', label: 'fewer trolleys than before', met: A < before,
          how: 'Before the trial the average was ' + before + '. Compare it with this week.', edge: A === before ? 'the average is the same as before, and “fewer” leaves that out.' : '' };
        if (w === 'half') return { w: w, text: 'The average at 07:00 is less than half of the average before.', label: 'less than half of the average before', met: 2 * A < before,
          how: 'Half of the average before is ' + before / 2 + '. Compare the average of this week with it.', edge: 2 * A === before ? 'half of ' + before + ' is ' + A + ', and “less than half” leaves out the half itself.' : '' };
        if (w === 'none') return { w: w, text: 'At least ' + many(n, 'morning has', 'mornings have') + ' no trolley at 07:00.', label: 'at least ' + many(n, 'morning', 'mornings') + ' with no trolley', met: zero >= n,
          how: 'Count the mornings with no trolley and compare with ' + n + '.', edge: zero === n ? '“at least ' + n + '” takes in ' + n + ' itself.' : '' };
        if (w === 'total') return { w: w, text: 'The total of the week is under ' + n + ' trolleys.', label: 'the total is under ' + n, met: total < n,
          how: 'Add the seven counts and compare the total with ' + n + '.', edge: total === n ? '“under ' + n + '” leaves out ' + n + ' itself.' : '' };
        if (w === 'calm') return { w: w, text: 'At least ' + m + ' of the 7 mornings have ' + many(n, 'trolley', 'trolleys') + ' or fewer at 07:00.', label: 'at least ' + m + ' mornings with ' + n + ' or fewer', met: calm >= m,
          how: 'Count the mornings with ' + many(n, 'trolley', 'trolleys') + ' or fewer and compare with ' + m + '.', edge: calm === m ? '“at least ' + m + '” takes in ' + m + ' itself.' : '' };
        feel = FEEL111[n];
        return { w: w, text: feel[0], label: feel[1], met: null };
      };
      do {
        A = r.pick([1, 2, 2, 3, 3]);
        counts = [A, A, A, A, A, A, A];
        moves = r.int(2, 4);
        for (i = 0; i < moves; i++) { days = r.sample(range(0, 7), 2); if (counts[days[1]] > 0) { counts[days[0]] += 1; counts[days[1]] -= 1; } }
        before = r.bool(0.2) ? r.pick([A, 2 * A]) : r.int(A + 2, A + 5);   // at times no better than before, or exactly half
        var top = most111(counts), zero = count111(counts, function (c) { return c === 0; }), n, calm;
        lines = [];
        n = r.pick([A, A, A + 1]);                                         // the average lines stand at the edge more often than not
        if (r.bool()) lines.push(line('atmost', n), line('under', n)); else lines.push(line(r.pick(['atmost', 'under']), r.pick([A, A, A + 1, Math.max(A - 1, 1)])));
        lines.push(line('feel', r.int(0, 2)));
        r.shuffle(['nomore', 'fewer', 'fewer', 'half', 'none', 'total', 'calm']).filter(function (w, at, a) { return a.indexOf(w) === at; }).slice(0, 5 - lines.length).forEach(function (w) {
          if (w === 'nomore') lines.push(line(w, r.pick([top, top, top - 1, top + 1])));
          else if (w === 'none') lines.push(line(w, Math.max(1, r.pick([zero, zero + 1]))));
          else if (w === 'total') lines.push(line(w, r.pick([7 * A, 7 * A + 1, 7 * (A + 1)])));
          else if (w === 'calm') { n = r.pick([A, Math.max(A - 1, 1)]); calm = count111(counts, function (c) { return c <= n; }); lines.push(line(w, n, Math.min(7, Math.max(1, r.pick([calm, calm, calm + 1, calm - 1]))))); }
          else lines.push(line(w));
        });
        lines = r.shuffle(lines);
        ok = lines.some(function (l) { return l.met === true; }) && lines.some(function (l) { return l.met === false; })
          && !(sameList(counts, [1, 2, 1, 2, 2, 3, 3]) && before === 6);   // the last one is the printed week
      } while (!ok);
      var verdict = function (l) { return l.met === null ? 'cannot tell' : l.met ? 'met' : 'not met'; };
      var fields = lines.map(function (l, at) {
        var here = 'Line ' + (at + 1) + ': ', v = verdict(l);
        if (l.met === null) return pick('line ' + (at + 1) + ': ' + l.label, VERDICTS111, v, [['met', here + 'the counts say how many trolleys stood there. They do not say what anybody thinks.'],
          ['not met', here + 'nobody has been asked, so the counts cannot say that it is not met either.']]);
        return pick('line ' + (at + 1) + ': ' + l.label, VERDICTS111, v, [[l.met ? 'not met' : 'met', here + (l.edge || l.how.charAt(0).toLowerCase() + l.how.slice(1))], ['cannot tell', here + 'the counts can tell. ' + l.how]]);
      });
      var asks = lines.map(function (l, at) { return { l: l, at: at }; }).filter(function (x) { return x.l.w === 'atmost' || x.l.w === 'under'; });
      var largest = asks.map(function (x) {
        var n = x.l.n, under = x.l.w === 'under', right = under ? 7 * n - 1 : 7 * n, here = 'Line ' + (x.at + 1) + ': ';
        return num('line ' + (x.at + 1) + ', “' + (under ? 'under ' : 'at most ') + n + '”: the largest total', right, under
          ? [[7 * n, here + 'a week of ' + 7 * n + ' trolleys has an average of exactly ' + n + ', and “under ' + n + '” leaves out ' + n + ' itself.'],
            [7 * (n - 1), here + 'an average need not be a whole number. A week with a few trolleys more still has an average under ' + n + '.'], [n, here + 'that is the average. Seven mornings share the total.']]
          : [[7 * n - 1, here + '“at most ' + n + '” takes in ' + n + ' itself. A week with one trolley more still meets the line.'], [7 * n + 1, here + 'that week has an average above ' + n + '.'], [n, here + 'that is the average. Seven mornings share the total.']]);
      });
      return {
        spec: { counts: counts, before: before, lines: lines.map(function (l) { return l.text; }), ask: asks.map(function (x) { return x.at + 1; }) },
        stem: [
          P('An idea is tried for one week at another block. The counts at 07:00 are ' + counts.join(', ') + '. Before the trial the average was ' + before + '. Five people have each written what “it worked” means.'),
          TABLE(['line', '“It worked” means'], lines.map(function (l, at) { return [String(at + 1), l.text]; }))
        ],
        parts: [
          part('The average of the week, and a verdict for each of the five lines', [[
            num('the average of the week', A, [[7 * A, 'That is the total of the week. Share it out over the 7 mornings.'], [most111(counts), 'That is the largest count. An average shares the total out over the 7 mornings.']])
          ].concat(fields.slice(0, 2)), fields.slice(2)], {
            rule: 'One mark for the average and lines 1 and 2, and one for lines 3 to 5.',
            why: 'The same week passes one wording and fails the next. A criterion must say which number counts, and whether the edge is inside or outside.'
          }),
          part(asks.length > 1 ? 'The largest total of one week that still meets each line about the average' : 'The largest total of one week that still meets the line about the average', [largest],
            { why: 'Seven mornings share the total. A week of ' + 7 * asks[0].l.n + ' trolleys has an average of exactly ' + asks[0].l.n + ': “at most ' + asks[0].l.n + '” takes it in, and “under ' + asks[0].l.n + '” leaves it out.' })
        ]
      };
    }
  });

  // ----- question 8: the inputs of a lift
  var PLATES111 = [[8, 545], [10, 680], [15, 1020], [17, 1155], [20, 1360], [24, 1635]];   // persons and kilograms. Not 13 persons, 885 kg: that is the printed lift
  var RATES111 = [['Once a second', 'once a second'], ['Twice a second', 'twice a second'], ['Four times a second', 'four times a second'], ['Ten times a second', 'ten times a second']];
  var OFTEN111 = ['once a second', 'twice a second', 'four times a second', 'ten times a second', 'each time the doors close', 'each time a button is pressed'];
  var TYPES111 = ['text', 'whole number', 'decimal number', 'true or false'], UNITS111 = ['persons', 'kg', 'seconds', 'no unit'];
  var DOES111 = ['no buzzer', 'the buzzer sounds', 'outside the range'];
  kind('B1.1.1', {
    id: 'sensor', q: 8, land: 3, form: 'Translate', tag: 'the setting', keeps: 'inputs, outputs and their ranges', of: 60,
    make: function (r) {
      var plate = r.pick(PLATES111), persons = plate[0], limit = plate[1], top = r.pick([1500, 2000, 2500, 3000].filter(function (m) { return m >= limit + 300; }));
      var rate = r.int(0, 3), storeys = r.pick([12, 16, 20, 25, 30, 40]), which = r.pick(['load', 'floor']);
      var others = RATES111.map(function (x) { return x[1]; }).filter(function (x, i) { return i !== rate; });
      var row = which === 'load' ? [[
        pick('type', TYPES111, 'whole number', [['decimal number', 'Read the question again: which kind of number does the sensor send?'], ['text', 'The program must compare the load with the limit, so it needs a number.'],
          ['true or false', 'Overloaded or not is what the program works out. The sensor sends the load itself.']]),
        pick('unit', UNITS111, 'kg', [['persons', 'The plate names persons too, but a sensor under the floor weighs. It cannot count heads.'], ['seconds', 'Seconds belong to the last column: how often the sensor sends.'],
          ['no unit', 'A load is a weight, and a weight needs its unit.']])
      ], [
        num('range: from', 0, [[1, 'An empty lift has a load too. What does the sensor send then?']]),
        num('range: to', top, [[limit, 'That is the limit on the plate. The range holds every value that the sensor can send, and the loads over the limit are the reason for the program.'],
          [persons, 'That is the number of persons on the plate. The range is about the load.'], [storeys, 'That is the highest storey. The range of `load` is about the weight in the lift.']]),
        pick('how often', OFTEN111, RATES111[rate][1], others.map(function (x) { return [x, 'Read the question again: how many times does the sensor send in one second?']; }).concat([
          ['each time the doors close', 'The sensor does not wait for the doors. The question says how often it sends.'], ['each time a button is pressed', 'Nobody presses anything for this input. The sensor sends by itself.']]))
      ]] : [[
        pick('type', TYPES111, 'whole number', [['text', 'A storey is sent as a number, so that the program can compare and count.'], ['decimal number', 'There is no storey 7.5. Which kind of number counts storeys?'],
          ['true or false', 'True or false could tell two storeys apart, and this lift serves ' + storeys + '.']]),
        pick('unit', UNITS111, 'no unit', [['kg', 'Kilograms belong to `load`. The number of a storey measures nothing.'], ['persons', 'The plate counts persons. The number of a storey measures nothing.'],
          ['seconds', 'Seconds belong to how often `load` is sent. The number of a storey measures nothing.']])
      ], [
        num('range: from', 1, [[0, 'The question says which storeys the lift serves. The lowest of them is 1.']]),
        num('range: to', storeys, [[top, 'That is the top of the range of `load`. Which storeys does the lift serve?'], [limit, 'That is the limit on the plate, in kilograms. Which storeys does the lift serve?'],
          [persons, 'That is the number of persons on the plate. Which storeys does the lift serve?']]),
        pick('how often', OFTEN111, 'each time a button is pressed', RATES111.map(function (x, i) {
          return [x[1], i === rate ? 'That is how often the sensor sends `load`. A button sends only when somebody presses it.' : 'A button does not send by the clock. It sends only when somebody presses it.'];
        }).concat([['each time the doors close', 'The doors do not send this input. Somebody inside the lift does.']]))
      ]];
      var inside = 'The range of `load` runs from 0 to ' + nf(top) + ', and this reading is inside it.';
      var cases = {
        limit: [limit, 'no buzzer', [['the buzzer sounds', '“Above ' + nf(limit) + ' kg” leaves out ' + nf(limit) + ' itself.'], ['outside the range', inside]]],
        over: [limit + 1, 'the buzzer sounds', [['no buzzer', nf(limit + 1) + ' is above ' + nf(limit) + ', if only by 1 kg.'], ['outside the range', inside]]],
        below: [limit - 1, 'no buzzer', [['the buzzer sounds', nf(limit - 1) + ' is not above ' + nf(limit) + '.'], ['outside the range', inside]]],
        empty: [0, 'no buzzer', [['outside the range', 'An empty lift sends 0, and the range starts at 0.'], ['the buzzer sounds', 'A load of 0 kg is far below the limit.']]],
        top: [top, 'the buzzer sounds', [['outside the range', 'The range runs up to ' + nf(top) + ', and ' + nf(top) + ' itself is inside it.'], ['no buzzer', nf(top) + ' kg is above the limit of ' + nf(limit) + ' kg.']]],
        minus: [-r.pick([1, 5, 40, 120]), 'outside the range', [['no buzzer', 'The reading is below the limit. Look at the range of the input first: can the sensor send this value?'],
          ['the buzzer sounds', 'The reading is not above the limit. Look at the range of the input: can the sensor send this value?']]],
        heavy: [limit + 10 * r.int(3, 25), 'the buzzer sounds', [['no buzzer', 'Compare the reading with the limit on the plate: ' + nf(limit) + ' kg.'], ['outside the range', inside]]],
        light: [10 * r.int(20, 50), 'no buzzer', [['the buzzer sounds', 'Compare the reading with the limit on the plate: ' + nf(limit) + ' kg.'], ['outside the range', inside]]]
      };
      var chosen = r.shuffle(['limit'].concat(r.bool(0.75) ? ['minus'].concat(r.sample(['over', 'below', 'empty', 'top', 'heavy', 'light'], 3)) : r.sample(['over', 'below', 'empty', 'top', 'heavy', 'light'], 4)));
      var readings = chosen.map(function (c) { return pick('a reading of `' + cases[c][0] + '`', DOES111, cases[c][1], cases[c][2]); });
      var minus = chosen.indexOf('minus') >= 0;
      return {
        spec: { persons: persons, limit: limit, top: top, rate: [1, 2, 4, 10][rate], storeys: storeys, row: which, readings: chosen.map(function (c) { return cases[c][0]; }) },
        stem: [
          P('The plate in the lift of another block says: ' + persons + ' persons, ' + nf(limit) + ' kg. ' + RATES111[rate][0] + ', a sensor under the floor sends `load`: a whole number of kilograms from 0 to ' + nf(top) + '. Above ' + nf(limit) + ' kg, a buzzer sounds, a sign shows OVERLOAD and the doors stay open.'),
          P('The lift serves storeys 1 to ' + storeys + '. Each time somebody inside presses a button, the program gets `floor`: the number of that storey. Nobody types anything.')
        ],
        parts: [
          part('The row of the input specification for `' + which + '`', row, { rule: 'One mark for the type and the unit, and one for the range and how often.',
            why: 'Nobody types this input. It still needs a type, a unit if it measures something, and a range, so that the program knows what it may be sent.' }),
          part('What the specification says for each reading of `load`', [readings.slice(0, 3), readings.slice(3)], { rule: 'One mark for the first three readings, and one for the last two.',
            why: 'The limit of ' + nf(limit) + ' kg is inside the range, and “above ' + nf(limit) + '” leaves out ' + nf(limit) + ' itself.'
              + (minus ? ' A reading below 0 is no load at all. The specification must say what the program does with it, or the lift will take it for an empty lift.' : ' The range says what the sensor may send: 0 to ' + nf(top) + '.') })
        ]
      };
    }
  });

  // ----- question 9: a bill with ++, shared equally
  kind('B1.1.1', {
    id: 'bill', q: 9, land: 3, form: 'Zhng it', tag: 'the setting', keeps: 'what goes in and what comes out', of: 60,
    make: function (r) {
      var people, food, service, both, gst, total, share, ok;
      do {   // no half cent to round, in the GST or in a share, and the GST does need rounding
        people = r.int(3, 8);
        food = 10 * r.int(835, 2400);                     // in cents: $83.50 to $240.00, in steps of 10 cents
        service = food / 10;
        both = food + service;
        gst = Math.floor((9 * both + 50) / 100);
        total = both + gst;
        share = Math.floor((2 * total + people) / (2 * people));
        ok = (9 * both) % 100 !== 50 && (2 * total) % (2 * people) !== people && (9 * both) % 100 !== 0 && !(food === 8640 && people === 4);   // the last one is the printed bill
      } while (!ok);
      var foodOnly = Math.floor((9 * food + 50) / 100);   // 9% of the food alone, the usual slip
      var gstWrong = (9 * both) % 100 < 50 ? gst + 1 : gst - 1, shareWrong = total % people === 0 ? null : (total % people) * 2 < people ? share + 1 : share - 1;
      var all = share * people, over = all - total, short = total - Math.floor(total / people) * people;   // cents too many, and cents missing when every share is rounded down
      var differ = over > 0 ? 'too much' : over < 0 ? 'too little' : 'neither', usd = function (cents) { return cents / 100; };
      var exact = String(9 * both), gst4 = '$' + (exact.length > 4 ? exact.slice(0, -4) : '0') + '.' + ('000' + exact).slice(-4);   // the GST before it is rounded, to four decimal places
      return {
        spec: { food: (food / 100).toFixed(2), people: people },
        stem: [P(['Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][people - 3] + ' neighbours share a restaurant bill equally. The prices on the menu end with ++: a 10% service charge is added to the food, then 9% GST on both together. The food costs '
          + money111(food) + '. A program works out each share to the nearest cent.')],
        parts: [
          part('The service charge, the GST and the total', [[
            num('service charge, in $', usd(service), [[usd(both), 'That is the food and the service charge together. The blank asks for the charge alone.'], [usd(foodOnly), 'That is 9% of the food. The service charge is 10%.']], { d: money111(service) })
          ], [
            num('GST to the nearest cent, in $', usd(gst), [[usd(foodOnly), 'GST is charged on the food and the service charge together, not on the food alone.'],
              [usd(gstWrong), 'The GST has more than two decimal places. The third one decides which way the cents go.']], { d: money111(gst) }),
            num('total, in $', usd(total), [[usd(both + foodOnly), 'That adds 9% of the food alone. The GST is worked out on the food and the service charge together.'], [usd(both), 'That is the food and the service charge. GST comes on top.'],
              [usd(both + gstWrong), 'This total holds a GST that was rounded the wrong way. Work the GST out to four decimal places first.']], { d: money111(total) })
          ]], { rule: 'One mark for the service charge, and one for the GST and the total.',
            why: '10% of ' + money111(food) + ' is ' + money111(service) + '. The GST is 9% of ' + money111(both) + ', which is ' + gst4 + ': ' + money111(gst) + ' to the nearest cent.' }),
          part('One share, all the shares and the difference', [[
            num('a share to the nearest cent, in $', usd(share), [[shareWrong === null ? null : usd(shareWrong), 'Divide the total by ' + people + ' and look at the third decimal place of the answer. It decides which way the cents go.'],
              [usd(total), 'That is the whole bill. Divide it by ' + people + '.']], { d: money111(share) }),
            num(people + ' shares, in $', usd(all), [[over ? usd(total) : null, 'That is the bill. Multiply the rounded share by ' + people + '.']], { d: money111(all) })
          ], [
            pick('together, the ' + people + ' shares are', ['too much', 'too little', 'neither'], differ, over === 0
              ? [['too much', 'This time the ' + people + ' shares make exactly the bill.'], ['too little', 'This time the ' + people + ' shares make exactly the bill.']]
              : [[over > 0 ? 'too little' : 'too much', 'Compare the two amounts again: which is larger, the ' + people + ' shares or the bill?'], ['neither', 'The ' + people + ' rounded shares are not quite the bill. Compare the two amounts.']]),
            num('by how many cents', Math.abs(over), [[over ? 0 : null, 'The ' + people + ' rounded shares are not quite the bill. Take one amount from the other.'], [usd(Math.abs(over)), 'The blank asks for cents, not for dollars.'],
              [over > 0 ? short : null, 'That many cents are missing when each share is rounded down. This program rounds to the nearest cent.']])
          ]], { rule: 'One mark for the two amounts, and one for the difference.',
            why: over ? 'The ' + people + ' shares of ' + money111(share) + ' make ' + money111(all) + ', and the bill is ' + money111(total) + '. The program did what its specification said, and the shares are still wrong by ' + many(Math.abs(over), 'cent', 'cents')
              + '. The specification never said what a share is when the total does not divide.'
              : 'This total divides by ' + people + ' exactly. Most totals do not, and a specification must say what a share is then.' })
        ]
      };
    }
  });

  // ===================== B1.1.2 The four big ideas of computational thinking =====================
  // This unit prints no code either. Each answer comes from the few lines of JavaScript beside its kind, and
  // tools/fresh_answers.py works it out again with code/moving_model.py, the model that the unit's pages were made from.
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
        } else wrong.push([T, p + ' is on the longest chain of waits, so the parts after it start sooner too.']);
        return num('halve ' + p + ': the job ends at minute', now, wrong);
      };
      var tell = function (p) {
        var half = mins[p] / 2, saved = T - halve(p);
        return saved === 0 ? 'Halving ' + p + ' changes nothing: ' + p + ' is not on the longest chain of waits.'
          : saved < half ? 'With ' + p + ' halved, the job ends only ' + saved + ' minutes sooner: then another part is the one that everything waits for.'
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
            here + (total === plate ? 'the load and the box together are exactly ' + plate + ' kg. Read step 3 again, word by word: which sums does it let on?'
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
            ['3', 'If the load and the box together are at most ' + plate + ' kg, put the box on. Go to step 5.'], ['4', 'Otherwise send the trip up. Start a new trip with this box.'],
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
          part('At the edges of the block, the rule may point at nothing', [pair.map(edgeField)], { why: 'A corner flat writes two notes, a flat at one edge writes three, and every other flat writes four. A rule needs a line for its edges.' }),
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

  // ---------- unit B1.1.3: computational thinking in action. The unit prints no code: its model, code/report_page_model.py, stands in for it ----------
  function street113(block) { return Number(block) < 15 ? 'Jalan Satu' : 'Jalan Dua'; }   // Blk 11 to 14, and Blk 15 to 18
  function count113(a, test) { return a.filter(test).length; }
  function once113(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }   // each thing once, in the order of its first coming
  // the eight ways of choosing among three things, as the options of a choice: "none of them", "A only", "B and C", "all three"
  function among113(ids, one, more) {
    var all = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    var name = function (flags) {
      var on = ids.filter(function (x, i) { return flags[i]; });
      return on.length === 0 ? 'none of them' : on.length === 3 ? 'all three' : on.length === 1 ? one + on[0] + ' only' : more + on.join(' and ');
    };
    return { name: name, options: all.map(name), all: all };
  }

  // ----- question 2: one street, typed in several ways, and a program that compares letter for letter
  function ways113(word) {   // six ways in which residents type "Jalan <word>"
    return { plain: 'Jalan ' + word, small: 'jalan ' + word.toLowerCase(), caps: 'JALAN ' + word.toUpperCase(), short: 'Jln ' + word, dot: 'Jln. ' + word, shortSmall: 'jln ' + word.toLowerCase() };
  }
  kind('B1.1.3', {
    id: 'street', q: 2, p: 'a', land: 1, form: 'Sabo', tag: 'the bug', keeps: 'the first table and its search', bug: true, of: 60,
    make: function (r) {
      var word = r.pick(['Satu', 'Dua']), otherWord = word === 'Satu' ? 'Dua' : 'Satu', name = 'Jalan ' + word, otherName = 'Jalan ' + otherWord;
      var mine = ways113(word), theirs = ways113(otherWord), key = r.bool(0.7) ? 'plain' : 'short';
      var near = key === 'plain' ? ['small', 'caps'] : ['shortSmall'];   // the same letters, with other capitals
      var far = key === 'plain' ? ['short', 'dot', 'shortSmall'] : ['plain', 'dot', 'small'];   // other letters, or a full stop
      var m = r.pick([4, 5, 5]), typed, others, kinds;
      do {
        typed = [key, r.pick(near), r.pick(far)];
        while (typed.length < m) typed.push(r.pick([key].concat(near, far)));
        kinds = once113(typed).length;
      } while (kinds < 3 || kinds > 4 || count113(typed, function (w) { return w === key; }) > 2);
      others = [key];   // a row of the other street, typed in the way of the search: only its last word differs
      while (others.length < 7 - m) others.push(r.pick(['plain', 'plain', 'short', 'small', 'dot']));
      var below = word === 'Satu' ? 10 : 14, otherBelow = 24 - below;   // the four blocks of a street are numbered from the next number on
      var rows = r.shuffle(typed.map(function (w) { return [String(below + r.int(1, 4)), mine[w], r.int(1, 9)]; })
        .concat(others.map(function (w) { return [String(otherBelow + r.int(1, 4)), theirs[w], r.int(1, 9)]; })));
      var asked = mine[key], low = function (t) { return t.toLowerCase(); }, code = function (t) { return '`' + t + '`'; };
      var isMine = function (x) { return street113(x[0]) === name; }, isTheirs = function (x) { return !isMine(x); }, typedAs = function (x) { return x[1]; };
      var found = count113(rows, function (x) { return x[1] === asked; });
      var meant = count113(rows, isMine);
      var mended = count113(rows, function (x) { return low(x[1]) === low(asked); });
      var start = asked.split(' ')[0] + ' ';
      var starts = count113(rows, function (x) { return x[1].indexOf(start) === 0; });   // the rows of both streets that begin as the search does
      var myWays = once113(rows.filter(isMine).map(typedAs)), theirWays = once113(rows.filter(isTheirs).map(typedAs));
      var missed = once113(rows.filter(function (x) { return isMine(x) && low(x[1]) !== low(asked); }).map(typedAs));
      var caught = once113(rows.filter(function (x) { return low(x[1]) === low(asked) && x[1] !== asked; }).map(typedAs));
      var each = 'To a program, a capital letter, a small letter and a full stop each make another way.';
      return {
        spec: { street: name, asked: asked, rows: rows },
        stem: [
          P('The first table of the report page keeps the street as each resident typed it, and many people write Jln for Jalan. Blk 11 to 14 stand on Jalan Satu, and Blk 15 to 18 on Jalan Dua. Here are seven reports of another evening.'),
          TABLE(['report', '`block`', '`street`', '`count`'], rows.map(function (x, i) { return [String(i + 1), x[0], code(x[1]), String(x[2])]; })),
          P('A program counts the rows whose `street` is exactly ' + code(asked) + '.')
        ],
        parts: [
          part('What the program finds, and what a person means', [[
            num('rows that the program finds', found, [
              [meant, 'A program compares letter for letter. To it, two ways of typing one street are two different streets.'],
              [mended, 'To a program, a capital letter and a small letter are two different characters.'],
              [starts, 'Read each street to its last letter. Is every one of those rows from ' + name + '?'],
              [7, 'The program counts only the rows whose street is exactly ' + code(asked) + '.']
            ]),
            num('reports from that street', meant, [
              [found, 'That is what the program finds. A person also reads the other ways of typing ' + name + '.'],
              [mended, 'A person reads `Jln` and `Jalan` as one word. Count every report whose block stands on ' + name + '.'],
              [7 - meant, 'Those are the reports from ' + otherName + '.'],
              [7, 'Not every report is from ' + name + '. Read the block of each row.']
            ])
          ]], { why: 'The program finds only the rows typed exactly as ' + code(asked) + '. A person reads ' + many(meant, 'report', 'reports') + ' from ' + name + ', however the street is typed.' }),
          part('The ways in which each street is typed', [[
            num('ways in which ' + name + ' is typed', myWays.length, [
              [meant, 'That is the number of reports from ' + name + '. Two of them may be typed in the same way: count each way once.'],
              [myWays.length + theirWays.length, 'That counts the ways of both streets. Count the ways of ' + name + ' alone.'],
              [myWays.length - 1, each],
              [1, 'To a person it is one street. Count the different strings that the program sees for it.']
            ]),
            num('ways in which ' + otherName + ' is typed', theirWays.length, [
              [7 - meant, 'That is the number of reports from ' + otherName + '. Two of them may be typed in the same way: count each way once.'],
              [myWays.length + theirWays.length, 'That counts the ways of both streets. Count the ways of ' + otherName + ' alone.'],
              theirWays.length > 1 ? [theirWays.length - 1, each] : null,
              [theirWays.length + 1, 'Count each way once, even when two reports use it.']
            ])
          ]], { why: name + ' is typed in ' + myWays.length + ' ways: ' + myWays.map(code).join(', ') + '. ' + otherName + ' is typed in ' + (theirWays.length === 1 ? 'one way' : theirWays.length + ' ways') + ': ' + theirWays.map(code).join(', ') + '.' }),
          part('The students mend the program: it now takes capital letters and small letters as the same', [[
            num('rows that the mended program finds', mended, [
              [found, 'The mend finds more: a way that differs only in its capital letters now counts as the same.'],
              [meant, 'The mend changes capital letters only. A way with other letters, or with a full stop, is still another string.'],
              [7, 'The mended program still looks for one street, and for one way of spelling its first word.']
            ]),
            num('reports from ' + name + ' that it still misses', meant - mended, [
              [meant - found, 'Those are the reports that the first program missed. The mend finds some of them.'],
              [mended, 'That is the number that it finds. How many reports from ' + name + ' are left?'],
              [0, 'The mend changes capital letters only. A way with other letters, or with a full stop, is still missed.']
            ])
          ]], {
            show: [TABLE(['report', 'street', 'first program', 'mended program'], rows.map(function (x, i) {
              return [String(i + 1), code(x[1]), isTheirs(x) ? 'other street' : x[1] === asked ? 'found' : 'missed', isTheirs(x) ? 'other street' : low(x[1]) === low(asked) ? 'found' : 'missed'];
            }))],
            why: 'The mend adds ' + caught.map(code).join(' and ') + ', and it still misses ' + missed.map(code).join(' and ') + '. A mend for every way of typing would never be finished. The form can stop asking for the street: a block stands on one street, and a table can keep that once.'
          })
        ]
      };
    }
  });

  // ----- question 3: three rules for the number that the list shows, and what the driver found
  var RULE113 = among113(['1', '2', '3'], 'rule ', 'rules ');
  function shows113(reports) { return [sum(reports), most111(reports), reports[reports.length - 1]]; }   // rule 1, rule 2, rule 3
  // the reports of one block, in the order in which they came. tie: the largest is also the latest. apart: it is not. one: a single report
  function reports113(r, shape) {
    var row;
    if (shape === 'one') return [r.int(2, 9)];
    do {
      row = range(0, r.bool(0.3) ? 4 : 3).map(function () { return r.int(1, 9); });
    } while ((shape === 'tie') !== (most111(row) === row[row.length - 1]) || (once113(row).length === 1 && r.bool(0.8)));
    return row;
  }
  kind('B1.1.3', {
    id: 'shown', q: 3, p: 'a', land: 1, form: 'Predict', tag: 'the rule', keeps: 'the three rules', of: 60,
    make: function (r) {
      var plan = r.shuffle(r.pick([['tie', 'apart'], ['tie', 'apart'], ['tie', 'apart'], ['tie', 'apart'], ['apart', 'apart'], ['tie', 'tie'], ['tie', 'tie'], ['one', 'apart'], ['one', 'tie']]));
      var names = r.sample(ESTATE111, 2), blocks, printed = function (row) { return sameList(row, [5, 5, 6]) || sameList(row, [4, 4, 1]); };
      do {
        blocks = plan.map(function (shape, i) { var reports = reports113(r, shape); return { block: names[i], reports: reports, found: reports[reports.length - 1], shape: shape }; });
      } while (sameList(blocks[0].reports, blocks[1].reports) || blocks.some(function (b) { return printed(b.reports); }));
      var shows = blocks.map(function (b) { return shows113(b.reports); });
      var fit = blocks.map(function (b, i) { return shows[i].map(function (v) { return v === b.found; }); });
      var both = fit[0].map(function (x, i) { return x && fit[1][i]; });
      var numbers = blocks.map(function (b, i) {
        var v = shows[i], here = 'Blk ' + b.block + ', ', first = b.reports[0];
        return [
          num('Blk ' + b.block + ': rule 1 shows', v[0], [[v[1], here + 'rule 1: that is the largest report. Rule 1 adds up all the reports of the block.'],
            [v[2], here + 'rule 1: that is the latest report. Rule 1 adds up all the reports of the block.']]),
          num('Blk ' + b.block + ': rule 2 shows', v[1], [[v[0], here + 'rule 2: that is the sum of the reports. Rule 2 takes one report, the largest.'],
            [v[2], here + 'rule 2: that is the latest report. Is an earlier report larger?'], [first, here + 'rule 2: that is the first report. Look along the whole row for the largest.']]),
          num('Blk ' + b.block + ': rule 3 shows', v[2], [[first, here + 'rule 3: that is the first report. The latest report is the last one of the row.'],
            [v[1], here + 'rule 3: that is the largest report. The latest report is the last one of the row.'], [v[0], here + 'rule 3: that is the sum of the reports. Rule 3 takes one report, the latest.']])
        ];
      });
      var fitField = function (b, f) {
        var here = 'Blk ' + b.block + ': ', wrong = [];
        if (b.shape === 'one') wrong.push(['rule 3 only', here + 'it has a single report. What does each of the three rules make of one number?'], ['rules 2 and 3', here + 'it has a single report. What does rule 1 make of one number?']);
        else if (f[1]) wrong.push(['rule 3 only', here + 'another rule shows the same number here. Compare each rule with what the driver found.'], ['rule 2 only', here + 'another rule shows the same number here. Compare each rule with what the driver found.']);
        else wrong.push(['rules 2 and 3', here + 'the largest report is not the latest one here. Which of the two did the driver find?'], ['rule 2 only', here + 'the largest report is not the latest one here. Which of the two did the driver find?']);
        RULE113.options.forEach(function (o) { wrong.push([o, here + 'compare what each rule shows with what the driver found.']); });
        return pick('at Blk ' + b.block, RULE113.options, RULE113.name(f), wrong);
      };
      var bothWrong = blocks.map(function (b, i) {
        return [RULE113.name(fit[i]), 'That is right for Blk ' + b.block + '. Which of those rules also shows what the driver found at Blk ' + blocks[1 - i].block + '?'];
      });
      RULE113.options.forEach(function (o) { bothWrong.push([o, 'A rule fits both blocks when it shows what the driver found at each of them. Go through the three rules, one at a time.']); });
      var one = blocks.filter(function (b) { return b.shape === 'one'; })[0], tie = blocks.filter(function (b) { return b.shape === 'tie'; }), apart = blocks.filter(function (b) { return b.shape === 'apart'; });
      var single = one ? 'Blk ' + one.block + ' has a single report, so every rule shows the same number there: it tests no rule. ' : '';
      var why = both[1]
        ? single + 'Rules 2 and 3 both fit. At ' + (tie.length === 2 ? 'these blocks' : 'Blk ' + tie[0].block) + ' the largest report is also the latest one, so the two blocks cannot tell these rules apart. A block whose latest report is smaller than an earlier one would.'
        : single + "Only rule 3 fits both blocks: the latest report is the one nearest in time to the driver's count. " + (apart.length === 2 ? 'At both blocks the latest report is smaller than an earlier one, so rule 2 shows too many there.'
          : 'At Blk ' + apart[0].block + ' the latest report is smaller than an earlier one, so rule 2 shows too many there.' + (tie.length ? ' Blk ' + tie[0].block + ' alone could not tell rules 2 and 3 apart: its largest report is also its latest.' : ''));
      var cell = function (b) { return 'Blk ' + b.block; };
      return {
        spec: { blocks: blocks.map(function (b) { return { block: b.block, reports: b.reports, found: b.found }; }) },
        stem: [
          P('Before the list of another morning, the page took these reports of two blocks. The students try three rules for the number that the list shows for a block. At 06:10 the driver counts the trolleys at each block.'),
          TABLE(['the row', cell(blocks[0]), cell(blocks[1])], [['the reports, in order', blocks[0].reports.join(', '), blocks[1].reports.join(', ')], ['the driver found, at 06:10', String(blocks[0].found), String(blocks[1].found)]]),
          TABLE(['rule', 'the number that the list shows for a block'], [['rule 1', 'add up its reports'], ['rule 2', 'take its largest report'], ['rule 3', 'take its latest report']])
        ],
        parts: [
          part('What each rule shows for the two blocks', [numbers[0], numbers[1]], {
            rule: 'One mark for each block.',
            show: [TABLE(['the row', cell(blocks[0]), cell(blocks[1])], [['the reports, in order', blocks[0].reports.join(', '), blocks[1].reports.join(', ')],
              ['rule 1: add them up', String(shows[0][0]), String(shows[1][0])], ['rule 2: take the largest', String(shows[0][1]), String(shows[1][1])],
              ['rule 3: take the latest', String(shows[0][2]), String(shows[1][2])], ['the driver found', String(blocks[0].found), String(blocks[1].found)]])],
            why: 'Rule 1 adds, so it shows more trolleys than any one report as soon as a block is reported twice. Rules 2 and 3 each take one of the reports.'
          }),
          part('The rules that show what the driver found', [[fitField(blocks[0], fit[0]), fitField(blocks[1], fit[1]), pick('at both blocks', RULE113.options, RULE113.name(both), bothWrong)]], { why: why })
        ]
      };
    }
  });

  // ----- question 4: the gate, report by report
  function clock113(s) { return two111(Math.floor(s / 3600)) + ':' + two111(Math.floor(s % 3600 / 60)) + ':' + two111(s % 60); }
  // for each report of a log in the order of time: n, the reports of its ticket in the last `window` seconds with this one, and whether it passes
  function gate113(log, most, window) {
    return log.map(function (x, i) {
      var n = count113(log.slice(0, i + 1), function (e) { return e.ticket === x.ticket && e.at > x.at - window; });
      return { n: n, ok: n <= most };
    });
  }
  function ticket113(r) { var L = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''), D = '23456789'.split(''); return r.pick(L) + r.pick(D) + r.pick(L) + r.pick(D); }
  kind('B1.1.3', {
    id: 'gate', q: 4, p: 'a', land: 2, form: 'Trace', tag: 'the sender', keeps: 'the three steps of the gate', of: 60,
    make: function (r) {
      var W, M, win, plot, codes, R1, R2, S, ev, burst, walk, t, i, j, c, ok, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.3 gate: no log that keeps clear of the edge of the window in 5,000 tries');
        W = r.pick([5, 10, 10, 15]); M = r.pick([2, 3, 3]); win = 60 * W; plot = r.pick(['late', 'late', 'second', 'honest']);
        codes = [];
        while (codes.length < 3) {
          c = ticket113(r);
          if (['K7Q2', 'M3X9', 'P4T8'].indexOf(c) < 0 && codes.every(function (x) { return x.charAt(0) !== c.charAt(0); })) codes.push(c);
        }
        R1 = codes[0]; R2 = codes[1]; S = codes[2]; ev = []; burst = [];
        var t0 = 3600 * r.int(19, 22) + 60 * r.int(2, 20) + r.int(0, 59);
        var add = function (at, ticket) { ev.push({ at: at, ticket: ticket }); };
        if (plot === 'late') {   // a burst of the script, one report more than the gate lets pass. Then one more, when part of the burst has left the window
          c = r.pick(M === 3 ? ['aba', 'aab', 'abb', 'aaa'] : ['aba', 'aab', 'abb']);   // who sends the first three reports: all inside one window
          add(t0, R1);
          add(t0 + r.int(70, 200), c.charAt(1) === 'a' ? R1 : R2);
          add(t0 + r.int(Math.round(0.45 * win), win - 40), c.charAt(2) === 'a' ? R1 : R2);
          t = Math.max(ev[1].at, ev[2].at) + r.int(120, 420);
          for (i = 0; i <= M; i++) { burst.push(t); add(t, S); t += r.int(2, 7); }
          if (M === 2) add(burst[M] + r.int(60, 200), R2);
          j = r.int(1, burst.length);   // the reports of the burst that have left the window when the last report comes
          add(burst[j - 1] + win + (j < burst.length ? r.int(1, burst[j] - burst[j - 1] - 1) : r.int(5, 90)), S);
        } else if (plot === 'second') {   // two bursts of the script inside one window, and a last report when only the first burst has left it
          add(t0, R1);
          add(t0 + r.int(70, 200), R2);
          t = t0 + r.int(240, 500);
          for (i = 0; i < M; i++) { burst.push(t); add(t, S); t += r.int(2, 7); }
          t = burst[0] + r.int(Math.round(0.35 * win), Math.round(0.7 * win));
          add(t, S); add(t + r.int(2, 7), S);
          if (M === 2) add(t + r.int(40, 150), R1);
          add(r.int(burst[M - 1] + win + 2, t + win - 2), S);
        } else {   // a resident walks past the blocks and sends one true report more than the gate lets pass. The script sends three
          walk = [t0];
          for (i = 1; i <= M; i++) walk.push(walk[i - 1] + r.int(50, Math.floor((win - 40) / M)));
          walk.forEach(function (at) { add(at, R1); });
          j = r.int(0, M - 1);   // the script sends between two reports of the walk
          t = walk[j] + r.int(20, walk[j + 1] - walk[j] - 22);
          for (i = 0; i < 3; i++) { add(t, S); t += r.int(2, 7); }
          if (M === 2) add(walk[M] + r.int(40, 150), R2);
          j = r.int(1, walk.length);   // the reports of the walk that have left the window when the resident reports once more
          add(walk[j - 1] + win + (j < walk.length ? r.int(20, 25) : r.int(20, 200)), R1);
        }
        ev.sort(function (a, b) { return a.at - b.at; });
        ok = ev.length === 8 && ev[0].ticket === R1 && ev[7].at < 24 * 3600 && ev.every(function (x, k) {
          return ev.slice(0, k).every(function (e) {
            var apart = x.at - e.at;
            return apart > 0 && (e.ticket !== x.ticket || (apart !== win && (x.ticket === S || Math.abs(apart - win) >= 20)));
          });
        });
      } while (!ok);
      var three = count113(codes, function (code) { return ev.some(function (x) { return x.ticket === code; }); }) === 3;
      var from = r.int(0, 7), walked = 0, sent = 0;
      ev.forEach(function (x) {   // the script goes down the list of blocks, 40 trolleys at each. A resident who walks goes from block to block
        if (x.ticket === S) { x.block = ESTATE111[(from + sent++) % 8]; x.count = 40; }
        else if (plot === 'honest' && x.ticket === R1) { x.block = ESTATE111[(from + 3 + walked++) % 8]; x.count = r.int(1, 6); }
        else { x.block = r.pick(ESTATE111); x.count = r.int(1, 9); }
      });
      var traced = gate113(ev, M, win), strict = gate113(ev, M - 1, win);
      var nField = function (i) {
        var x = ev[i], here = 'Report ' + (i + 1) + ': ', inside = function (e) { return e.at > x.at - win; }, upTo = ev.slice(0, i + 1);
        var anyone = count113(upTo, inside), ever = count113(upTo, function (e) { return e.ticket === x.ticket; });
        var passed = count113(ev.slice(0, i), function (e, k) { return e.ticket === x.ticket && inside(e) && traced[k].ok; }) + 1;
        return num('report ' + (i + 1) + ': n', traced[i].n, [
          [ever, here + 'only the last ' + W + ' minutes count. Which reports of this ticket are older than that?'],
          [passed, here + 'a refused report has still been sent. Step 1 counts it.'],
          [anyone, here + 'count the reports of this ticket only.'],
          [traced[i].n - 1, here + 'n counts this report too.']
        ]);
      };
      var okField = function (i) {
        return pick('report ' + (i + 1) + ': accepted?', ['yes', 'no'], traced[i].ok ? 'yes' : 'no', [traced[i].ok
          ? ['no', 'Report ' + (i + 1) + ': compare its n with ' + M + '. Step 2 refuses a report only when its n is more than ' + M + ': an n of exactly ' + M + ' passes.']
          : ['yes', 'Report ' + (i + 1) + ': compare its n with ' + M + '. Step 2 refuses every report whose n is more than ' + M + ', whoever sends it.']]);
      };
      var rows = range(1, 8), ofScript = function (x) { return x.ticket === S; };
      var tally = function (trace) {
        return { script: count113(ev, function (x, k) { return ofScript(x) && trace[k].ok; }), residents: count113(ev, function (x, k) { return !ofScript(x) && !trace[k].ok; }) };
      };
      var was = tally(traced), now = tally(strict), scripts = count113(ev, ofScript), residents = 8 - scripts;
      var dropped = rows.filter(function (i) { return count113(ev.slice(0, i + 1), function (e) { return e.ticket === ev[i].ticket; }) > traced[i].n; }).pop();
      var gone = dropped == null ? 0 : count113(ev.slice(0, dropped + 1), function (e) { return e.ticket === ev[dropped].ticket; }) - traced[dropped].n;
      return {
        spec: { most: M, minutes: W, script: S, log: ev.map(function (x) { return [clock113(x.at), x.ticket, x.block, x.count]; }) },
        stem: [
          P('On another evening, ' + (three ? 'three' : 'two') + ' tickets send eight reports. Ticket `' + S + '` is a script. '
            + (plot !== 'honest' ? (three ? 'The other two tickets are residents.' : 'The other ticket is a resident.')
              : three ? 'The other two are residents: ticket `' + R1 + '` walks past the blocks and reports each one truly.' : 'Ticket `' + R1 + '` is a resident who walks past the blocks and reports each one truly.')),
          TABLE(['step', 'the gate'], [['1', 'Find n: the reports that this ticket has sent in the last ' + W + ' minutes, accepted or not, with this one.'],
            ['2', 'If n is more than ' + M + ', refuse the report.'], ['3', 'Otherwise accept it.']]),
          TABLE(['report', 'time', 'ticket', 'block', 'count'], ev.map(function (x, k) { return [String(k + 1), '`' + clock113(x.at) + '`', '`' + x.ticket + '`', x.block, String(x.count)]; })),
          P('Report 1 is done: its n is 1, and the gate accepts it.')
        ],
        parts: [
          part('The log: n, and yes or no, for reports 2 to 8', [rows.slice(0, 4).map(nField), rows.slice(4).map(nField), rows.map(okField)], {
            rule: 'One mark for n of reports 2 to 5, one for n of reports 6 to 8, and one for the seven answers of yes or no.',
            show: [TABLE(['report', 'time', 'ticket', 'n', 'accepted?'], ev.map(function (x, k) { return [String(k + 1), '`' + clock113(x.at) + '`', '`' + x.ticket + '`', String(traced[k].n), traced[k].ok ? 'yes' : 'no']; }))],
            why: (dropped == null ? 'Every earlier report of a ticket is still inside the ' + W + ' minutes when its next one comes. '
              : 'When report ' + (dropped + 1) + ' comes, ' + many(gone, 'earlier report', 'earlier reports') + ' of its ticket ' + (gone === 1 ? 'is' : 'are') + ' older than ' + W + ' minutes and no longer ' + (gone === 1 ? 'counts' : 'count') + '. ')
              + 'Step 1 counts the reports of one ticket only, and it counts the refused ones too.'
          }),
          part('What the gate did', [[
            num('reports of the script that the gate accepted', was.script, [
              [scripts, 'That is every report of the script. Did the gate accept them all?'],
              [scripts - was.script, 'Those are the reports of the script that the gate refused.'],
              [8 - (scripts - was.script) - was.residents, 'Count the accepted reports of ticket `' + S + '` only.']
            ]),
            num('reports of residents that the gate refused', was.residents, [
              [scripts - was.script, 'Those are refused reports of the script. Count the refused reports of the other tickets.'],
              [scripts - was.script + was.residents, 'That counts the refused reports of the script too.'],
              [residents - was.residents, 'Those are the reports of residents that the gate accepted.']
            ])
          ]], { why: 'The gate accepted ' + was.script + ' of the ' + scripts + ' reports of the script. ' + (was.residents ? 'It also refused ' + many(was.residents, 'report', 'reports') + ' of a resident: a gate counts reports, and it cannot see who sends them.' : 'It refused no report of a resident.') }),
          part('A stricter gate: step 2 refuses a report when n is more than ' + (M - 1), [[
            num('reports of the script that the stricter gate accepts', now.script, [
              [was.script, 'That is the gate as it was. Compare each n of the script with ' + (M - 1) + '.'],
              [scripts - now.script, 'Those are the reports of the script that it refuses.']
            ]),
            num('reports of residents that it refuses', now.residents, [
              [was.residents, 'That is the gate as it was. Is there a report of a resident whose n is more than ' + (M - 1) + '?'],
              [residents - now.residents, 'Those are the reports of residents that it accepts.']
            ])
          ]], {
            why: 'No n changes, because step 1 counts refused reports too. Only the test of step 2 changes. '
              + (now.residents > was.residents ? 'The stricter gate stops ' + many(was.script - now.script, 'more report', 'more reports') + ' of the script, and it refuses ' + many(now.residents - was.residents, 'more report of a resident', 'more reports of residents') + '. A gate counts reports: it cannot see who sends them.'
                : 'Here the stricter gate stops ' + many(was.script - now.script, 'more report', 'more reports') + ' of the script and refuses no more reports of residents.')
          })
        ]
      };
    }
  });

  // ----- question 5: three rules that fit the practice photos, and three photos sent later
  // What a photo shows: [what, wheels, a wire basket, an orange handle]. The key names the rules that are wrong for it.
  // None of these is one of the shop's trolleys:
  var THINGS113 = {
    none: [['a bicycle', 2, false, false], ['a kick scooter', 2, false, false], ['a wheelbarrow', 1, false, false], ['a market trolley on two wheels', 2, false, false]],
    A: [['a pram', 4, false, false], ['a suitcase on four wheels', 4, false, false], ['a skateboard', 4, false, false], ['a toy car', 4, false, false]],
    B: [['a bicycle with a wire basket', 2, true, false], ['a tricycle with a wire basket', 3, true, false]],
    C: [['a kick scooter with an orange handle', 2, false, true], ['a tricycle with an orange handle', 3, false, true]],
    AB: [["another shop's trolley, with a green handle", 4, true, false], ['a mobility scooter with a wire basket', 4, true, false]],
    AC: [['a toy wagon with an orange handle', 4, false, true], ['a flat trolley for boxes, with an orange handle', 4, false, true]],
    BC: [["one of the shop's hand baskets, of wire with an orange handle", 0, true, true]]
  };
  // and these are, as a photo may show them:
  var OWN113 = {
    none: [['a trolley of the shop by the bins', 4, true, true], ['a trolley of the shop in the car park', 4, true, true]],
    A: [['a trolley of the shop on its side, one wheel gone', 3, true, true], ['a trolley of the shop, half behind a pillar', 2, true, true]],
    B: [['a trolley of the shop, a raincoat over its basket', 4, false, true]],
    C: [['a trolley of the shop, its handle wrapped in a plastic bag', 4, true, false]]
  };
  var ABC113 = among113(['A', 'B', 'C'], '', ''), PHOTO113 = among113(['7', '8', '9'], 'photo ', 'photos ');
  var FEATURE113 = { A: 'four wheels', B: 'a wire basket', C: 'an orange handle' };
  function says113(rule, p) { return rule === 'A' ? p[1] === 4 : rule === 'B' ? p[2] : p[3]; }   // what a rule says of a photo: true for a trolley of the shop
  function right113(rule, photos) { return count113(photos, function (p) { return says113(rule, p) === p[4]; }); }
  kind('B1.1.3', {
    id: 'photos', q: 5, land: 2, form: 'Can or not?', tag: 'the test', keeps: 'the three rules of the program', of: 60,
    make: function (r) {
      var ABC = ['A', 'B', 'C'], yn = function (x) { return x ? 'yes' : 'no'; }, tries = 0;
      var target = r.pick([['B', 'C'], ['B', 'C'], ['A', 'C'], ['A', 'C'], ['A', 'B'], ['A', 'B'], ['A', 'B', 'C']]);   // the rules that are right for all six practice photos
      var broken = ABC.filter(function (x) { return target.indexOf(x) < 0; })[0];
      var few = r.pick([1, 1, 2]), others = broken ? r.sample(THINGS113[broken], few).concat(r.sample(THINGS113.none, 3 - few)) : r.sample(THINGS113.none, 3);
      var practice = range(0, 3).map(function () { return ['a trolley of the shop', 4, true, true, true]; }).concat(r.shuffle(others).map(function (t) { return t.concat([false]); }));
      var pool = [], later, scores, key;
      for (key in THINGS113) THINGS113[key].forEach(function (t) { if (others.indexOf(t) < 0 && key !== 'none') pool.push(t.concat([false])); });
      for (key in OWN113) OWN113[key].forEach(function (t) { pool.push(t.concat([true])); });
      do {   // three later photos that tell the rules of the target apart, with a trolley of the shop and a thing that is none among them
        if (++tries > 5000) throw new Error('B1.1.3 photos: no three later photos tell the rules apart in 5,000 tries');
        later = r.sample(pool, 3);
        scores = ABC.map(function (x) { return right113(x, later); });
      } while (once113(target.map(function (x) { return scores[ABC.indexOf(x)]; })).length < target.length
        || !later.some(function (p) { return p[4]; }) || !later.some(function (p) { return !p[4]; }));
      var fit = ABC.map(function (x) { return right113(x, practice) === 6; });
      var score = function (x) { return scores[ABC.indexOf(x)]; };
      var ranked = target.slice().sort(function (a, b) { return score(b) - score(a); }), best = ranked[0], worst = ranked[ranked.length - 1];
      var wrongOf = function (x) { return later.map(function (p) { return says113(x, p) !== p[4]; }); };
      var telling = 7 + range(0, 3).filter(function (i) { return wrongOf(worst)[i] && !wrongOf(best)[i]; })[0];   // a later photo that the weakest rule gets wrong and the best one gets right
      var fitWrong = ABC113.all.map(function (g, i) {
        var bad = ABC.filter(function (x, k) { return g[k] && !fit[k]; })[0], o = ABC113.options[i];
        return bad ? [o, 'Check rule ' + bad + ' against photos 4 to 6. A thing that is no trolley may still have ' + FEATURE113[bad] + '.']
          : i === 0 ? [o, 'A rule is right for a photo when it says yes for a trolley of the shop and no for anything else. Check each rule against all six.']
            : [o, 'Another rule is right for all six as well. Check each rule against photos 4 to 6.'];
      });
      var scoreField = function (x) {
        var said = count113(later, function (p) { return says113(x, p); });
        return num('rule ' + x + ': right out of 3', score(x), [[3 - score(x), 'Rule ' + x + ': that is the number of photos that it gets wrong.'],
          [said, 'Rule ' + x + ': that is the number of photos for which it says yes. A rule is right when it says the same as the last column, yes or no.']]);
      };
      var bestWrong = ABC.map(function (x) {
        return ['rule ' + x, fit[ABC.indexOf(x)] ? 'Among the rules that are right for all six, another one gets more of photos 7 to 9 right.'
          : 'Check rule ' + x + ' against the six practice photos first. The program keeps only a rule that is right for all six.'];
      });
      var missWrong = [[PHOTO113.name(wrongOf(best)), 'Those are the photos that the best of those rules gets wrong. Take the weakest one.'],
        [PHOTO113.name(wrongOf(worst).map(function (x) { return !x; })), 'Those are the photos that it gets right.']];
      PHOTO113.options.forEach(function (o) { missWrong.push([o, 'Take the rule that is right for all six and has the lowest score on photos 7 to 9. For which photos does it not say the same as the last column?']); });
      var head = ['photo', 'what it shows', 'wheels', 'wire basket', 'orange handle', "the shop's trolley?"];
      var line = function (no, p) { return [no, p[0], String(p[1]), yn(p[2]), yn(p[3]), yn(p[4])]; };
      return {
        spec: { practice: practice, later: later },
        stem: [
          P('In week 5 the program gets six other practice photos, which the students have labelled. It looks for a rule that is right for all six. Three rules that it could find: **A** four wheels, **B** a wire basket, **C** an orange handle. A rule says yes when the photo shows its feature. It is right when the last column says the same.'),
          TABLE(head, [line('1 to 3', ['three trolleys of the shop', 4, true, true, true])].concat(practice.slice(3).map(function (p, i) { return line(String(i + 4), p); })), 'The practice photos', true),
          P('Later, residents send photos 7 to 9. The last column says what each one really shows.'),
          TABLE(head, later.map(function (p, i) { return line(String(i + 7), p); }), 'Sent later by residents', true)
        ],
        parts: [
          part('The practice photos', [[pick('the rules that are right for all six', ABC113.options, ABC113.name(fit), fitWrong)]], {
            why: (broken ? 'Rule ' + broken + ' is wrong for ' + and111(practice.slice(3).filter(function (p) { return says113(broken, p); }).map(function (p) { return p[0]; })) + (few === 1 ? ': it has ' : ': each has ') + FEATURE113[broken] + ' too. ' : '')
              + (target.length === 3 ? 'All three rules are' : 'Rules ' + target.join(' and ') + ' are') + ' right for all six, so the practice photos cannot tell them apart.'
          }),
          part('Photos 7 to 9: how many each rule gets right', [[scoreField('A')], [scoreField('B')], [scoreField('C')]], {
            rule: 'One mark for each rule.',
            show: [TABLE(['photo', 'rule A says', 'rule B says', 'rule C says', "the shop's trolley?"], later.map(function (p, i) { return [String(i + 7)].concat(ABC.map(function (x) { return yn(says113(x, p)); }), [yn(p[4])]); }))],
            why: 'A rule is right for a photo when it says the same as the last column. Saying no to a thing that is no trolley is right too.'
          }),
          part('The rule that the program keeps', [[
            pick('the best rule on photos 7 to 9, among the rules that are right for all six', ['rule A', 'rule B', 'rule C'], 'rule ' + best, bestWrong),
            pick('the later photos that the weakest of those rules gets wrong', PHOTO113.options, PHOTO113.name(wrongOf(worst)), missWrong)
          ]], {
            why: 'Rule ' + best + ' gets ' + score(best) + ' of the 3 later photos right, and rule ' + worst + ' only ' + score(worst) + '. ' + (target.length === 3 ? 'All three rules' : 'Both') + ' are right for all six practice photos, so a program that stops at the first rule that fits may keep rule ' + worst
              + '. A practice photo like photo ' + telling + ' would have told the two apart.'
          })
        ]
      };
    }
  });

  // ----- question 7: two orders for the round of the van
  function round113(order, shop, load, next, change, how) {   // the minute at which each block is cleared, and the changes of street. how: a way of getting it wrong
    var now = 0, here = how === 'there' ? street113(order[0]) : shop, at = [], changes = 0;
    order.forEach(function (b) {
      var s = street113(b);
      if (s !== here) changes++;
      now += how === 'next' ? next : how === 'change' ? change : s === here ? next : change;
      if (how === 'arrive') at.push(now);
      now += how === 'noload' ? 0 : load;
      if (how !== 'arrive') at.push(now);
      here = s;
    });
    return { at: at, changes: changes };
  }
  kind('B1.1.3', {
    id: 'round', q: 7, p: 'a', land: 2, form: 'Like that also can?', tag: 'the order', keeps: 'the two rounds of the van', of: 60,
    make: function (r) {
      var stops, blocks, counts, shop, load, next, change, most, byStreet, r1, r2, onShop, chosen, nums, ok, tries = 0, far = r.bool(0.7);   // far: the block with the most trolleys is not on the shop's street
      var down = function (list) { return list.slice().sort(function (a, b) { return counts[b] - counts[a]; }); };
      var on = function (street) { return function (b) { return street113(b) === street; }; }, off = function (street) { return function (b) { return street113(b) !== street; }; };
      do {
        if (++tries > 5000) throw new Error('B1.1.3 round: no morning with two rounds that differ in 5,000 tries');
        stops = r.pick([5, 6, 6]);
        chosen = r.sample(ESTATE111, stops); nums = r.sample(range(1, 10), stops);
        blocks = ESTATE111.filter(function (b) { return chosen.indexOf(b) >= 0; });
        counts = {};
        blocks.forEach(function (b, i) { counts[b] = nums[i]; });
        shop = r.pick(['Jalan Satu', 'Jalan Dua']); load = r.pick([3, 4, 5]); next = r.pick([2, 3]); change = r.pick([5, 6, 7, 8]);
        most = down(blocks);
        byStreet = down(blocks.filter(on(shop))).concat(down(blocks.filter(off(shop))));
        r1 = round113(most, shop, load, next, change); r2 = round113(byStreet, shop, load, next, change);
        onShop = count113(blocks, on(shop));
        ok = onShop >= 2 && stops - onShop >= 2 && r1.changes >= 2 && r1.at[stops - 1] < 60 && (street113(most[0]) !== shop) === far
          && !(sameList(most, ['15', '13', '18', '16', '11', '14']) && load === 4 && next === 2 && change === 6);   // the last one is the printed morning
      } while (!ok);
      var end1 = r1.at[stops - 1], end2 = r2.at[stops - 1], top = most[0], place = byStreet.indexOf(top), waits = r2.at[place] - r1.at[0];
      var otherStreet = shop === 'Jalan Satu' ? 'Jalan Dua' : 'Jalan Satu';
      var up = function (list) { return down(list).reverse(); };
      var minutes = function (label, order, mine, theirs, other) {
        var go = function (how) { return round113(order, shop, load, next, change, how).at; };
        return seq(label, mine.at, [
          [go('next'), 'A drive to a block on the other street takes ' + change + ' minutes, not ' + next + '.'],
          [go('arrive'), 'Those are the minutes at which the van arrives. A block is cleared after ' + load + ' more minutes of loading.'],
          [go('noload'), 'Add the ' + load + ' minutes of loading at each block.'],
          [go('there'), 'The van starts at the shop, on ' + shop + '. Is the first block on that street?'],
          [go('change'), 'A drive to a block on the same street takes ' + next + ' minutes, not ' + change + '.'],
          [theirs.at, 'Those are the minutes of round ' + other + '.']
        ]);
      };
      var firstOff = street113(most[0]) !== shop;
      return {
        spec: { counts: counts, start: '06:00', shop_street: shop, load: load, next_block: next, change_street: change },
        stem: [
          P('The list of another morning has ' + stops + ' blocks. Blk 11 to 14 stand on Jalan Satu, and Blk 15 to 18 on Jalan Dua. The van leaves the shop, on ' + shop + ', at 06:00. It takes ' + next + ' minutes to reach a block on the same street, '
            + change + ' minutes to reach one on the other street, and ' + load + ' minutes to load at each block.'),
          TABLE(['block', 'trolleys'], blocks.map(function (b) { return ['Blk ' + b, String(counts[b])]; })),
          P("**Round 1:** the most trolleys first. **Round 2:** one street at a time, the shop's street first, and the most first on each street.")
        ],
        parts: [
          part('Round 1: the most trolleys first', [[
            seq('round 1: the ' + stops + ' blocks in order (type 15 for Blk 15)', most, [
              [byStreet, 'That is one street at a time. Round 1 goes to the block with the most trolleys next, on either street.'],
              [most.slice().reverse(), 'Round 1 begins with the most trolleys, not with the fewest.'],
              [blocks, 'That is the order of the table. Sort the blocks by their trolleys, the most first.']
            ]),
            minutes('round 1: cleared at, in minutes after 06:00 (type 10 for 06:10)', most, r1, r2, 2)
          ]], { show: [TABLE(['stop', 'block', 'trolleys', 'cleared at'], most.map(function (b, i) { return [String(i + 1), 'Blk ' + b, String(counts[b]), '06:' + two111(r1.at[i])]; }))],
            why: 'Each stop is a drive and then ' + load + ' minutes of loading: ' + next + ' + ' + load + ' = ' + (next + load) + ' minutes on the same street, and ' + change + ' + ' + load + ' = ' + (change + load) + ' minutes after a change of street.' }),
          part('Round 2: the blocks in order', [[
            seq('round 2: the ' + stops + ' blocks in order', byStreet, [
              [most, 'That is round 1 again. Round 2 clears one street, then the other.'],
              [down(blocks.filter(off(shop))).concat(down(blocks.filter(on(shop)))), "Round 2 begins on the shop's street, " + shop + '.'],
              [blocks.filter(on(shop)).concat(blocks.filter(off(shop))), 'On each street, the block with the most trolleys comes first.'],
              [up(blocks.filter(on(shop))).concat(up(blocks.filter(off(shop)))), 'On each street, the block with the most trolleys comes first.']
            ])
          ]], { why: 'First the blocks of ' + shop + ', the most trolleys first: ' + down(blocks.filter(on(shop))).join(', ') + '. Then the blocks of ' + otherStreet + ' in the same way: ' + down(blocks.filter(off(shop))).join(', ') + '.' }),
          part('Round 2: the minutes', [[minutes('round 2: cleared at, in minutes after 06:00', byStreet, r2, r1, 1)]],
            { show: [TABLE(['stop', 'block', 'trolleys', 'cleared at'], byStreet.map(function (b, i) { return [String(i + 1), 'Blk ' + b, String(counts[b]), '06:' + two111(r2.at[i])]; }))] }),
          part('The two rounds, side by side', [[
            num('changes of street in round 1', r1.changes, [
              firstOff ? [r1.changes - 1, 'The first drive is a change of street too, when the first block is not on the street of the shop.'] : [r1.changes + 1, 'The first block is on the street of the shop, so the first drive is no change.'],
              [stops - 1, 'Not every drive changes street. Count the drives that end on another street than they began.'],
              [stops, 'Not every drive changes street. Count the drives that end on another street than they began.']
            ]),
            num('changes of street in round 2', r2.changes, [
              [0, 'The van clears ' + shop + ' and then drives to ' + otherStreet + '. That drive is a change.'],
              [2, 'Round 2 ends on ' + otherStreet + '. It does not drive back.'],
              [r1.changes, 'That is round 1. Round 2 clears one street, then the other.']
            ]),
            num('minutes by which round 2 ends sooner', end1 - end2, [
              [end2, 'That is the minute at which round 2 ends. Take it away from the minute at which round 1 ends.'],
              [end1, 'That is the minute at which round 1 ends. Take away the minute at which round 2 ends.'],
              [change - next, 'That is what one change of street costs more than a drive on the same street. How many more changes has round 1?'],
              [r1.changes * (change - next), 'Round 2 changes street once too. Count only the changes that round 1 has more.']
            ])
          ]], { why: 'A change of street costs ' + change + ' minutes where a drive on the same street costs ' + next + ': ' + (change - next) + ' minutes more. Round 1 changes street ' + r1.changes + ' times and round 2 once: '
            + (r1.changes - 1) + ' × ' + (change - next) + ' = ' + (end1 - end2) + ' minutes.' }),
          part('Blk ' + top + ' has the most trolleys', [[
            num('minutes by which round 2 clears Blk ' + top + ' later than round 1 (type 0 if it is no later)', waits, waits > 0 ? [
              [r2.at[place], 'That is the minute at which round 2 clears Blk ' + top + '. Take away its minute in round 1.'],
              [0, 'In round 2 the blocks of ' + shop + ' come before Blk ' + top + '.'],
              [end1 - end2, 'That is the gain at the end of the round. Look at Blk ' + top + ' alone, in both rounds.']
            ] : [
              [end1 - end2, 'That is the gain at the end of the round. Look at Blk ' + top + ' alone, in both rounds.'],
              [r1.at[0], 'That is the minute at which round 1 clears it. At which minute does round 2 clear it?']
            ])
          ]], { why: waits > 0 ? 'Round 1 clears Blk ' + top + ' at 06:' + two111(r1.at[0]) + ', and round 2 only at 06:' + two111(r2.at[place]) + ', as stop ' + (place + 1) + '. Round 2 ends ' + (end1 - end2)
            + ' minutes sooner, and the block with the most trolleys waits ' + waits + ' minutes longer. Which round is better depends on what the committee measures.'
            : 'Blk ' + top + ' stands on the street of the shop and has the most trolleys there, so both rounds clear it first. On this morning round 2 costs that block nothing, and it ends ' + (end1 - end2) + ' minutes sooner.' })
        ]
      };
    }
  });

  // ----- question 9: from a fault back to the one part to open
  var PARTS113 = [['A', 'Report screen', 'A resident picks a block, types a count, takes a photo and taps Send.'],
    ['B', 'Photo check', "Passes a report on only when its photo shows one of the shop's trolleys."],
    ['C', 'Gate', 'Passes a report on unless its ticket has sent more than 3 in the last 10 minutes.'],
    ['D', 'Tables', 'Keep every report that reaches them, and each block with its street.'],
    ['E', 'List', 'At 06:00, shows the driver the latest count of each block, the most first.'],
    ['F', 'Chart', 'On Mondays, shows the shop the reports of each block in the past week.']];
  // [the fault, the part to open, a hint for any other part, hints for the parts that tempt]
  var FAULTS113 = [
    ['The form takes a count of 0 and sends it.', 'A', 'which part does a resident type the count into?',
      { D: 'the tables keep what reaches them. Which part let a resident send that count?', C: 'the gate counts the reports of one ticket. It never reads the count of trolleys.' }],
    ['After a tap on Send, the form gives no sign. Residents tap it again and again.', 'A', 'no report is lost here. Which part should tell the resident that the report is sent?',
      { C: 'the gate may stop some of the extra reports, but it does not cause them. Which part leaves the resident unsure?' }],
    ['In sunlight, nobody can read the pale grey words of the form.', 'A', 'this fault comes before any report is sent. Which part does a resident see?', {}],
    ['The driver finds a pram at Blk 12. Its photo passed as a trolley.', 'B', 'which part looks at the photo of a report?',
      { E: 'the list shows what the tables hold. Which part should have stopped that report?', D: 'the tables keep what reaches them. Which part should have stopped that report?' }],
    ["The shop's new trolleys have blue handles. Every report of one is refused.", 'B', 'only one part cares what a trolley looks like.',
      { C: 'the gate refuses by counting the reports of a ticket. It never looks at a trolley.' }],
    ['A photo taken in heavy rain never passes, however clear the trolley is.', 'B', 'which part looks at the photo of a report?',
      { C: 'the gate refuses by counting the reports of a ticket. It never looks at a photo.' }],
    ["Another shop's green trolley is on the list. The driver may not take it.", 'B', 'which part should pass only the trolleys of this shop?',
      { E: 'the list shows what the tables hold. Which part should have stopped that report?', D: 'the tables keep what reaches them. Which part should have stopped that report?' }],
    ['A cleaner reports four blocks in six minutes. The fourth report is refused, though every one is true.', 'C', 'which part counts the reports that one ticket sends in a short time?',
      { B: 'nothing is said against the photo. Which part counts the reports of one ticket?' }],
    ['A ticket is refused once. After that it is refused all week.', 'C', 'which part decides by its ticket whether a report passes?',
      { B: 'the photo check looks at one photo at a time. Which part remembers what a ticket has sent?' }],
    ['On Monday the chart shows 400 reports that one ticket sent within a minute.', 'C', 'the chart shows what was kept. Which part should stop a ticket that sends so many reports?',
      { D: 'the tables keep what reaches them. Which part should stop a ticket that sends so many reports?' }],
    ['The list shows 40 trolleys at each of five blocks. One ticket sent all five reports in ten seconds.', 'C', 'the list shows what was kept. Which part should stop a ticket that sends reports so fast?',
      { D: 'the tables keep what reaches them. Which part should stop a ticket that sends reports so fast?' }],
    ['One report is kept twice, so the chart counts it twice.', 'D', 'the chart counts what it reads. Which part keeps each report?',
      { F: 'the chart counts what it reads, and it reads the report twice. Which part holds it twice?' }],
    ['Every screen spells the street of Blk 15 to 18 as Jalan Dau.', 'D', 'the same wrong street is on every screen. Where is the street of a block kept, once?',
      { A: 'residents no longer type the street: the form stopped asking for it. Where is the street of a block kept?' }],
    ['A report passes the gate. It is never on the list, and the chart does not count it.', 'D', 'the report passed the last test, and two screens miss it. Where should it have been kept?',
      { C: 'the report passed the gate, so the gate did its work. Which part comes next on the way down?' }],
    ['The list adds up the reports of a block. The chart is right.', 'E', 'the chart reads the same tables and is right. Which part works out the number of a block for the driver?',
      { D: 'the chart reads the same tables and is right, so the tables hold the right reports.' }],
    ['The list is ready only at 06:40, after the van has left.', 'E', 'which part must be ready when the van leaves?', {}],
    ['The list leaves out every block with one trolley. The chart counts the reports of those blocks.', 'E', 'the chart shows that the tables hold those reports. Which part leaves them out?', {}],
    ['The bars of the chart are right, but the names of the blocks under them are mixed up. The list is right.', 'F', 'the list reads the same tables and is right. Which part draws the bars and their names?',
      { D: 'the list reads the same tables and is right, so the tables hold each block with its reports.' }],
    ['On Monday the chart shows the week before last. The list is right every morning.', 'F', 'the list reads the same tables and is right. Which part chooses the week to show?', {}],
    ['The chart leaves out the reports of Sunday. The tables hold them.', 'F', 'the tables hold the reports, so they did their work. Which part reads them and leaves some out?', {}]
  ];
  kind('B1.1.3', {
    id: 'faults', q: 9, p: 'a', land: 3, form: 'Gostan', tag: 'the direction', keeps: 'the six parts of the page', of: 60,
    make: function (r) {
      var options = PARTS113.map(function (p) { return p[0] + ' ' + p[1]; }), option = function (letter) { return options['ABCDEF'.indexOf(letter)]; }, five, letters, tries = 0;
      do {   // five faults in at least four parts, and never three in one part
        if (++tries > 5000) throw new Error('B1.1.3 faults: no five faults in four parts in 5,000 tries');
        five = r.sample(FAULTS113, 5);
        letters = five.map(function (f) { return f[1]; });
      } while (once113(letters).length < 4);
      var fields = five.map(function (f, i) {
        var here = 'Fault ' + (i + 1) + ': ', wrong = [], key;
        for (key in f[3]) wrong.push([option(key), here + f[3][key]]);
        options.forEach(function (o) { wrong.push([o, here + f[2]]); });
        return pick('fault ' + (i + 1), options, option(f[1]), wrong);
      });
      var idle = 'ABCDEF'.split('').filter(function (x) { return letters.indexOf(x) < 0; });
      return {
        spec: { faults: five.map(function (f) { return f[0]; }) },
        stem: [
          P('In week 6 the page is in use, in six parts. A report passes from A to B to C to D. The list and the chart each read the tables.'),
          TABLE(['part', 'its one job'], PARTS113.map(function (p) { return ['**' + p[0] + '** ' + p[1], p[2]]; })),
          P('Five faults are reported. Work backwards from each fault to the one part to open. A part may hold two of the faults, or none.'),
          TABLE(['fault', 'what is reported'], five.map(function (f, i) { return [String(i + 1), f[0]]; }))
        ],
        parts: [part('The one part to open for each fault', [fields.slice(0, 3), fields.slice(3)], {
          rule: 'One mark for faults 1 to 3, and one for faults 4 and 5.',
          show: [TABLE(['fault', 'the part to open'], five.map(function (f, i) { return [String(i + 1), option(f[1])]; }))],
          why: 'Follow the report back along its way to the first part that could have caused the fault. A fault on one screen, while the other screen is right, is that screen\'s own. A fault on both screens lies in what both read. '
            + 'Nobody opens ' + (idle.length === 1 ? 'part ' + idle[0] : 'parts ' + and111(idle)) + ' here.'
        })]
      };
    }
  });

  // ---------- unit B1.1.4: tracing flowcharts. site/chart.js draws each chart from data and walks it, and code/flowchart_model.py walks the same data again ----------
  function walk114(chart, inputs, limit) { return CHART.walk(chart, inputs || [], null, limit || 1200); }
  // the chart of the count, as the unit prints it: one pass for each form, and a form for scheme A adds 1 to votes
  function count114() {
    return {
      n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'forms ← 0'], 3: [0, 2, 'box', 'votes ← 0'], 4: [0, 3, 'ask', 'a form is left ?'], 5: [0, 4, 'io', 'INPUT choice'],
        6: [0, 5, 'box', 'forms ← forms + 1'], 7: [0, 6, 'ask', 'choice = "A" ?'], 8: [0, 7, 'box', 'votes ← votes + 1'], 9: [4.6, 3, 'io', 'OUTPUT votes, forms'], 10: [4.6, 4, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', 'yes'], ['4', '9', 'no'], ['5', '6', ''], ['6', '7', ''], ['7', '8', 'yes'], ['7', '4', 'no', { join: [-2.25, 6] }],
        ['8', '4', '', { via: [[0, 7.5], [-2.25, 7.5], [-2.25, 2.5]], join: [0, 2.5] }], ['9', '10', '']],
      run: { 4: 'MORE() ?' }, gap: { 2: 4.8 }
    };
  }
  var HEAD114 = ['`choice`', '`forms`', '`votes`', 'OUTPUT'];
  // the trace table of the count: one row before the loop, then one row for each form
  function counted114(pile) {
    var w = walk114(count114(), pile);
    return { walk: w, rows: CHART.table(w, '4', ['choice', 'forms', 'votes']).map(function (x) { return [String(x.choice), String(x.forms), String(x.votes), x.OUTPUT]; }) };
  }
  function pile114(r, n, votes) {   // n forms, of which `votes` say A, in a shuffled order
    return r.shuffle(range(0, n).map(function (i) { return i < votes ? 'A' : r.pick(['B', 'C', 'D']); }));
  }
  // the piles that the unit prints: a fresh question never repeats one
  var PRINTED114 = [['C', 'A', 'A', 'D', 'A'], ['A', 'D', 'A', 'A', 'C'], ['B', 'A', 'A', 'C', 'D', 'A'], ['A', 'A', 'C'], ['C', 'B', 'D']];
  function printed114(pile) { return PRINTED114.some(function (p) { return sameList(p, pile); }); }

  // ----- question 1: the same forms, counted in another order
  kind('B1.1.4', {
    id: 'order', q: 1, land: 1, form: 'Predict', tag: 'the order', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n, votes, first, second, t1, t2, v1, v2, alike, tries = 0;
      var column = function (rows) { return rows.slice(1).map(function (x) { return Number(x[2]); }); };
      do {
        if (++tries > 5000) throw new Error('B1.1.4 order: no two orders that differ in two rows in 5,000 tries');
        n = r.pick([5, 5, 6]); votes = r.int(2, n - 2);
        first = pile114(r, n, votes); second = r.shuffle(first);
        t1 = counted114(first).rows; t2 = counted114(second).rows;
        v1 = column(t1); v2 = column(t2);
        alike = count113(v1, function (v, i) { return v === v2[i]; });
      } while (alike > n - 2 || printed114(first) || printed114(second));
      var others = second.map(function (c, i) { return count113(second.slice(0, i + 1), function (x) { return x !== 'A'; }); });
      return {
        spec: { chart: count114(), first: first, second: second },
        stem: [
          P('The chart counts the votes for scheme A. In the morning a pile of ' + n + ' forms is counted in this order: ' + first.join(', ') + '. The table shows that count. In the afternoon the same forms are counted again, in another order: ' + second.join(', ') + '.'),
          CHARTS([{ d: count114(), cap: 'The count' }]),
          TABLE(HEAD114, t1, 'The count of the morning')
        ],
        parts: [
          part('Before you trace: what the afternoon count writes', [[
            num('OUTPUT of the afternoon: `votes`', votes, [
              [n - votes, 'That is the number of forms that are not for A. `votes` counts the forms that say A.'],
              [n, 'That is the number of forms. `votes` counts only the forms that say A.']
            ]),
            num('OUTPUT of the afternoon: `forms`', n, [
              [votes, 'That is `votes`. `forms` counts every form of the pile.'],
              [n + 1, 'Box 4 is asked once more than there are forms, but box 6 runs once for each form.']
            ])
          ]], { why: 'Box 6 adds 1 for every form, and box 8 adds 1 for every form that says A. Neither box asks where in the pile a form lies, so the same forms give the same output in any order.' }),
          part('Trace the afternoon count', [[
            seq('the `votes` column after each form, from top to bottom', v2, [
              [v1, 'That is the column of the morning. Take the forms in the order of the afternoon.'],
              [range(1, n + 1), 'That is the `forms` column. `votes` grows only in a pass where the choice is A.'],
              [[0].concat(v2.slice(0, n - 1)), 'That column starts with the row before the loop. Start with the row of the first form.'],
              [others, 'Box 7 asks for A. Count the forms that say A.']
            ])
          ]], { show: [TABLE(HEAD114, t2, 'The count of the afternoon')] }),
          part('The two tables, row by row', [[
            num('of the ' + n + ' rows with a form, the rows in which `votes` is the same in both tables', alike, [
              [n, '`votes` ends the same, but on the way it differs. Compare the two columns row by row.'],
              [n - alike, 'Those are the rows in which `votes` differs.'],
              [alike + 1, 'Leave out the first row, before the loop. Count only the rows of the ' + n + ' forms.']
            ]),
            pick('the column that is the same in both tables, in every row', ['choice', 'forms', 'votes'], 'forms', [
              ['votes', '`votes` is the same in only ' + many(alike, 'row', 'rows') + ' of the ' + n + '.'],
              ['choice', 'The forms come in another order, so the choices differ.']
            ])
          ]], { why: '`forms` grows by 1 in every pass, whatever the form says. `votes` depends on which forms have come so far, so the two columns differ on the way and agree at the end.' })
        ]
      };
    }
  });

  // ----- question 2: three charts of one rule that look alike and are not
  function rule114(test, yes) {   // one question about support. yes: the output that the yes arrow leads down to
    var no = yes === 'pass' ? 'fail' : 'pass';
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT support'], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, 'io', 'OUTPUT "' + yes + '"'], 5: [3.1, 3, 'io', 'OUTPUT "' + no + '"'], 6: [0, 4, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '5', 'no', { via: [[3.1, 2]] }], ['4', '6', ''], ['5', '6', '', { via: [[3.1, 4]] }]] };
  }
  kind('B1.1.4', {
    id: 'rule', q: 2, land: 1, form: 'Like that also can?', tag: 'the diamond', keeps: 'the rule of 75%', of: 60,
    make: function (r) {
      var H = r.pick([64, 80, 88, 104, 112, 120, 136, 144, 152, 160]), N = H * 3 / 4, names = ['X', 'Y', 'Z'], tries = [N - 1, N, N + 1];
      // four ways of drawing the rule, and five ways of getting it wrong for one of the three numbers: [the question, where yes leads, what is wrong]
      var right = [['support ≥ ' + N, 'pass'], ['support < ' + N, 'fail'], ['support > ' + (N - 1), 'pass'], ['support ≤ ' + (N - 1), 'fail']];
      var wrong = [
        ['support > ' + N, 'pass', 'asks whether `support` is more than ' + N + '. With exactly ' + N + ' the answer is no, and it writes "fail". But "at least ' + N + '" lets ' + N + ' itself pass.'],
        ['support ≤ ' + N, 'fail', 'asks whether `support` is ' + N + ' or less, and its yes leads to "fail". So exactly ' + N + ' fails. But "at least ' + N + '" lets ' + N + ' itself pass.'],
        ['support ≥ ' + (N - 1), 'pass', 'lets a support of ' + (N - 1) + ' pass, which is one household too few.'],
        ['support < ' + (N - 1), 'fail', 'fails only a support under ' + (N - 1) + '. So ' + (N - 1) + ' itself passes, which is one household too few.'],
        ['support = ' + N, 'pass', 'passes only a support of exactly ' + N + '. With ' + (N + 1) + ' the answer is no, and it writes "fail", though ' + (N + 1) + ' is more than enough.']
      ];
      var two, bad = r.pick(wrong), three, charts, says, should, breaks, at;
      do { two = r.sample(right, 2); } while (two[0][1] === two[1][1] && r.bool(0.6));   // most often one of the right charts leads down to "pass" and the other to "fail"
      three = r.shuffle(two.concat([bad]));
      charts = three.map(function (v) { return rule114(v[0], v[1]); });
      says = charts.map(function (c) { return tries.map(function (s) { return walk114(c, [s]).outputs[0]; }); });
      should = tries.map(function (s) { return s >= N ? 'pass' : 'fail'; });
      breaks = range(0, 3).filter(function (i) { return !sameList(says[i], should); });
      at = tries.filter(function (s, k) { return says[breaks[0]][k] !== should[k]; });
      if (breaks.length !== 1 || at.length !== 1 || three[breaks[0]] !== bad) throw new Error('B1.1.4 rule: one chart breaks the rule, for one number');
      var cell = function (i, k) {
        return pick('chart ' + names[i] + ': `support` = ' + tries[k], ['pass', 'fail'], says[i][k], [[says[i][k] === 'pass' ? 'fail' : 'pass',
          'Chart ' + names[i] + ', `support` = ' + tries[k] + ': answer the question of the diamond, then follow the arrow that carries your answer. Read the output at its end.']]);
      };
      var keepers = range(0, 3).filter(function (i) { return i !== breaks[0]; }), B = names[breaks[0]];
      return {
        spec: { households: H, needed: N, tries: tries, charts: charts },
        stem: [
          P('HDB upgrades the flats of a block only if at least 75% of its eligible households vote yes. A block has ' + H + ' eligible households, so ' + N + ' must vote yes. `support` is the number that did. Three residents draw the rule as charts X, Y and Z.'),
          CHARTS(charts.map(function (c, i) { return { d: c, cap: 'Chart ' + names[i] }; }))
        ],
        parts: [
          part('What each chart writes', [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (k) { return cell(i, k); }); }), {
            rule: 'One mark for each chart.',
            show: [TABLE(['`support`', 'the rule says', 'chart X', 'chart Y', 'chart Z'], tries.map(function (s, k) { return [String(s), should[k], says[0][k], says[1][k], says[2][k]]; }))],
            why: 'The arrow that goes down leads to "pass" in one chart and to "fail" in another. Read the question and both labels before you follow an arrow.'
          }),
          part('The chart that breaks the rule', [[
            pick('the chart that breaks the rule', ['chart X', 'chart Y', 'chart Z'], 'chart ' + B, keepers.map(function (i) {
              return ['chart ' + names[i], 'Chart ' + names[i] + ' writes what the rule says for all three numbers. Compare each chart with the rule, number by number.'];
            })),
            num('the `support` for which it writes the wrong word', at[0], tries.filter(function (s) { return s !== at[0]; }).map(function (s) {
              return [s, 'For ' + s + ' the chart writes "' + says[breaks[0]][tries.indexOf(s)] + '", as the rule says.'];
            }))
          ]], { why: 'Chart ' + B + ' ' + bad[2] + ' Charts ' + names[keepers[0]] + ' and ' + names[keepers[1]] + ' ask in different ways and both keep the rule.' })
        ]
      };
    }
  });

  // ----- questions 3 and 4: a loop that counts, its two boxes changed over, and one box taken out
  function stamp114(a, test, writeFirst) {   // writeFirst: the box that writes n comes before the box that adds
    var add = ['box', 'n ← n + 1'], out = ['io', 'OUTPUT n'], four = writeFirst ? out : add, five = writeFirst ? add : out;
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'n ← ' + a], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, four[0], four[1]], 5: [0, 4, five[0], five[1]], 6: [2.9, 2, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '6', 'no'], ['4', '5', ''], ['5', '3', '', { via: [[0, 4.5], [-1.7, 4.5], [-1.7, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } };
  }
  // every start with every way of asking: 60 loops, each a different chart
  var LOOPS114 = (function () {
    var out = [];
    [0, 1, 4, 7, 10, 12, 15, 18, 20, 24, 27, 30, 36, 40, 45, 50, 58, 60, 72, 88].forEach(function (a) { ['<', '≤', '≠'].forEach(function (sign) { out.push([a, sign]); }); });
    return out;
  })();
  function loop114(r, item) {   // three or four passes. Never the chart of the page, which counts from 0 while n < 3
    var a = item[0], sign = item[1], passes = a === 0 && sign === '<' ? 4 : r.pick([3, 3, 4]), end = a + passes;
    return { a: a, passes: passes, test: 'n ' + sign + ' ' + (sign === '≤' ? end - 1 : end), end: end, last: end - 1 };
  }
  kind('B1.1.4', {
    id: 'stamp', q: 3, land: 1, form: 'Compare', tag: 'two boxes', keeps: 'a loop that counts in ones', list: LOOPS114,
    make: function (r, item) {
      var L = loop114(r, item), P1 = stamp114(L.a, L.test, false), R1 = stamp114(L.a, L.test, true);
      var outP = walk114(P1).outputs.map(Number), outR = walk114(R1).outputs.map(Number);
      if (outP.length !== L.passes || outR.length !== L.passes) throw new Error('B1.1.4 stamp: the loop makes ' + L.passes + ' passes');
      return {
        spec: { P: P1, R: R1 },
        stem: [
          P('A stamp prints a running number on each form. The counters try it out with chart P. Chart R is the same chart with boxes 4 and 5 in each other\'s place.'),
          CHARTS([{ d: P1, cap: 'Chart P' }, { d: R1, cap: 'Chart R' }])
        ],
        parts: [
          part('Chart P', [[seq('the outputs of chart P, in order', outP, [
            [outR, 'Those are the outputs of chart R. Chart P adds before it writes.'],
            [outP.slice(0, -1), 'With `n` = ' + L.last + ' the question of box 3 still says yes, so there is one more pass.'],
            [outP.concat([L.end + 1]), 'With `n` = ' + L.end + ' the question of box 3 says no. The flow goes to END.'],
            [[L.a].concat(outP), 'Box 4 adds before box 5 writes, so the start, ' + L.a + ', is never written.']
          ])]]),
          part('Chart R', [[seq('the outputs of chart R, in order', outR, [
            [outP, 'Those are the outputs of chart P. Chart R writes `n` before it adds.'],
            [outR.concat([L.end]), 'After the last pass `n` is ' + L.end + ', and the question of box 3 says no. Chart R does not write again.'],
            [outR.slice(1), 'Chart R writes before it adds, so its first output is the start, ' + L.a + '.']
          ])]]),
          part('The two charts, side by side', [[
            num('the number that chart R writes and chart P never does', L.a, [
              [L.end, 'Chart P writes that number, and chart R does not.'],
              [L.a + 1, 'Both charts write that number.'],
              [L.last, 'Both charts write that number.']
            ]),
            num('the number that chart P writes and chart R never does', L.end, [
              [L.a, 'Chart R writes that number, and chart P does not.'],
              [L.last, 'Both charts write that number.'],
              [L.a + 1, 'Both charts write that number.']
            ])
          ]], { why: 'Both charts make the same ' + L.passes + ' passes and reach END with `n` = ' + L.end + '. Chart P adds first, so it never writes the start, ' + L.a + '. Chart R writes first, so it never writes the last value, ' + L.end + '.' })
        ]
      };
    }
  });
  kind('B1.1.4', {
    id: 'out', q: 4, land: 1, form: 'Why like that?', tag: 'one box', keeps: 'the other boxes of the chart', list: LOOPS114,
    make: function (r, item) {
      var L = loop114(r, item), writeFirst = r.bool(), chart = stamp114(L.a, L.test, writeFirst), adds = writeFirst ? '5' : '4';
      var options = ['it writes ' + many(L.passes, 'number', 'numbers') + ' and reaches END', 'it writes nothing and reaches END', 'it writes ' + L.a + ' again and again, without end', 'it writes larger and larger numbers, without end'];
      var without = function (box) {   // the chart without one box: what it does, and n when box 3 is asked for the fourth time
        var w = walk114(CHART.withoutBox(chart, box), [], 400), asked = 0, n = null, fourth = null;
        w.steps.forEach(function (s) {
          if (s.set.n != null) n = s.set.n;
          if (s.box === '3' && ++asked === 4) fourth = n;
        });
        return { does: !w.ended ? options[2] : w.outputs.length ? options[0] : options[1], fourth: fourth };
      };
      var field = function (box, name) {
        var d = without(box), here = 'Chart ' + name + ': ', wrong = [];
        if (box === adds) wrong.push([options[3], here + 'which box makes `n` larger? Look for it in chart ' + name + '.'], [options[0], here + 'look at the question of box 3. Which box could ever make it say no?']);
        else wrong.push([options[0], here + 'which box writes a number? Look for it in chart ' + name + '.'], [options[2], here + 'the box that adds is still there, so `n` grows in every pass. And which box writes?']);
        options.forEach(function (o) { wrong.push([o, here + 'follow three passes with a finger. What is written, and does `n` change?']); });
        return [
          pick('what chart ' + name + ' does', options, d.does, wrong),
          num('chart ' + name + ': `n` when box 3 is asked for the fourth time', d.fourth, box === adds
            ? [[L.a + 3, here + 'is the box that adds still in the chart?'], [L.a + 1, here + 'is the box that adds still in the chart?'], [L.a + 4, here + 'is the box that adds still in the chart?']]
            : [[L.a, here + 'the box that adds is still there. Three passes add 1 three times.'], [L.a + 4, here + 'box 3 is asked once before the first pass. At the fourth asking, three passes are done.'],
              [L.a + 2, here + 'box 3 is asked once before the first pass. At the fourth asking, three passes are done.']])
        ];
      };
      var whyOf = function (box) {
        return box === adds ? 'Without the box that adds, `n` stays at ' + L.a + '. The question of box 3 says yes every time, so the flow never reaches END.'
          : 'Without the OUTPUT box nothing is written. `n` still grows, so the loop ends after ' + many(L.passes, 'pass', 'passes') + ', as in chart P.';
      };
      return {
        spec: { chart: chart },
        stem: [
          P('The counters try a numbering stamp with chart P. Then they take one box out. The arrow that led to that box now leads to the box after it.'),
          CHARTS([{ d: chart, cap: 'Chart P' }])
        ],
        parts: [
          part('Chart Q is chart P without box 4', [field('4', 'Q')], { why: whyOf('4') }),
          part('Chart U is chart P without box 5', [field('5', 'U')], { why: whyOf('5') })
        ]
      };
    }
  });

  // ----- question 5: the same loop with its question asked first, or asked last
  function slips114(test, askFirst, outFirst) {   // outFirst: the slip is written before the count goes down
    var out = ['io', 'OUTPUT "slip"'], down = ['box', 'left ← left − 1'], one = outFirst ? out : down, two = outFirst ? down : out;
    return askFirst
      ? { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT left'], 3: [0, 2, 'ask', test + ' ?'], 4: [0, 3, one[0], one[1]], 5: [0, 4, two[0], two[1]], 6: [2.9, 2, 'end', 'END'] },
        e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '6', 'no'], ['4', '5', ''], ['5', '3', '', { via: [[0, 4.5], [-1.9, 4.5], [-1.9, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } }
      : { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT left'], 3: [0, 2, one[0], one[1]], 4: [0, 3, two[0], two[1]], 5: [0, 4, 'ask', test + ' ?'], 6: [2.9, 4, 'end', 'END'] },
        e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', ''], ['5', '6', 'no'], ['5', '3', 'yes', { via: [[0, 4.8], [-1.9, 4.8], [-1.9, 1.5]], join: [0, 1.5] }]], gap: { 1: 4.8 } };
  }
  kind('B1.1.4', {
    id: 'slips', q: 5, land: 1, form: 'Can or not?', tag: 'the question', keeps: 'the slip and the count down',
    list: (function () {   // every way of asking, with 1 to 5 households left, and the two boxes of the loop in either order
      var out = [];
      ['left > 0', 'left ≠ 0', 'left ≥ 1'].forEach(function (test) { [1, 2, 3, 4, 5].forEach(function (left) { [true, false].forEach(function (outFirst) { out.push([test, left, outFirst]); }); }); });
      return out;
    })(),
    make: function (r, item) {
      var test = item[0], left = item[1], S = slips114(test, true, item[2]), T = slips114(test, false, item[2]);
      var s = walk114(S, [left], 300), t = walk114(T, [left], 300), s0 = walk114(S, [0], 300), t0 = walk114(T, [0], 300);
      var asked = function (w, box) { return CHART.visits(w)[box] || 0; };
      var three = ['it writes no slip', 'it writes 1 slip', 'it never ends'], zero = !t0.ended ? three[2] : three[t0.outputs.length];
      if (!s.ended || !t.ended || s.outputs.length !== left || t.outputs.length !== left || !s0.ended || s0.outputs.length !== 0 || (t0.ended && t0.outputs.length !== 1)) throw new Error('B1.1.4 slips: the charts differ only for 0');
      var hereS = 'Chart S, `left` = ' + left + ': ', hereT = 'Chart T, `left` = ' + left + ': ';
      return {
        spec: { S: S, T: T, left: left },
        stem: [
          P('A household that has not voted gets a reminder slip. `left` is the number of households that have not voted yet. Chart S asks before it writes a slip. Chart T asks after.'),
          CHARTS([{ d: S, cap: 'Chart S' }, { d: T, cap: 'Chart T' }])
        ],
        parts: [
          part('Chart S, which asks first, with ' + many(left, 'household', 'households') + ' left', [[
            num('chart S: slips written', left, [
              [left - 1, hereS + 'the pass in which `left` goes from 1 to 0 writes a slip too.'],
              [left + 1, hereS + 'when `left` is 0 the question says no, and the flow goes to END.']
            ]),
            num('chart S: times box 3 is asked', asked(s, '3'), [
              [left, hereS + 'box 3 is asked once more after the last slip. That is when the answer is no.'],
              [left + 2, hereS + 'box 3 is asked once before each slip, and once more at the end.']
            ])
          ]], { why: 'The loop makes ' + many(left, 'pass', 'passes') + ', with one slip in each. Box 3 is asked before each pass, and once more when `left` is 0.' }),
          part('Chart T, which asks last, with ' + many(left, 'household', 'households') + ' left', [[
            num('chart T: slips written', left, [
              [left - 1, hereT + 'the first slip is written before any question is asked.'],
              [left + 1, hereT + 'after slip ' + left + ', `left` is 0 and the question says no.']
            ]),
            num('chart T: times box 5 is asked', asked(t, '5'), [
              [left + 1, hereT + 'box 5 is asked only after a slip, so it is asked as often as a slip is written.'],
              [left - 1, hereT + 'box 5 is asked after every slip, also after the last one.']
            ])
          ]], { why: 'The loop makes ' + many(left, 'pass', 'passes') + ', with one slip in each. Box 5 is asked at the end of each pass, and never before the first.' }),
          part('The secretary wants chart T for every block. Find a block for which it goes wrong', [[
            num('the number of households left for which the two charts do different things', 0, [
              [left, 'You traced both charts for ' + left + ' already, and they wrote the same number of slips. Think of the smallest number that `left` can be.'],
              [1, 'For 1 both charts write a slip and then end. Think of the smallest number that `left` can be.']
            ]),
            pick('what chart T does for that number', three, zero, zero === three[2]
              ? [[three[1], 'After the first slip, `left` is ' + MINUS + '1. What does the question `' + test + ' ?` say for ' + MINUS + '1?'], [three[0], 'Chart T writes a slip before it asks anything.']]
              : [[three[0], 'Chart T writes a slip before it asks anything.'], [three[2], 'After the first slip, `left` is ' + MINUS + '1. What does the question `' + test + ' ?` say for ' + MINUS + '1?']])
          ]], { why: 'With `left` = 0, chart S asks first and writes no slip. Chart T writes a slip before it asks. '
            + (zero === three[2] ? 'Then `left` is ' + MINUS + '1, which is not 0, so its question says yes without end.' : 'So a block where everybody has voted still gets a slip.')
            + ' A loop that asks at the end always makes at least one pass.' })
        ]
      };
    }
  });

  // ----- question 6: trace a pile, then count the visits of a bigger pile without a trace
  kind('B1.1.4', {
    id: 'pile', q: 6, land: 2, form: 'Trace', tag: 'the pile', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n, votes, pile, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 pile: no new pile in 5,000 tries');
        n = r.pick([5, 6, 6, 7]); votes = r.int(1, n - 1); pile = pile114(r, n, votes);
      } while (printed114(pile));
      var t = counted114(pile), column = t.rows.slice(1).map(function (x) { return Number(x[2]); });
      var others = pile.map(function (c, i) { return count113(pile.slice(0, i + 1), function (x) { return x !== 'A'; }); });
      var big = r.int(24, 95), bigVotes = r.int(Math.ceil(big / 3), big - 4);
      var v = CHART.visits(walk114(count114(), range(0, big).map(function (i) { return i < bigVotes ? 'A' : 'C'; }), 3000));
      return {
        spec: { chart: count114(), pile: pile, forms: big, votes: bigVotes },
        stem: [
          P('The chart counts the votes for scheme A. The counters try it by hand with a pile of ' + n + ' forms, in this order: ' + pile.join(', ') + '.'),
          CHARTS([{ d: count114(), cap: 'The count' }])
        ],
        parts: [
          part('Trace the count of this pile', [
            [seq('the `votes` column after each form, from top to bottom', column, [
              [range(1, n + 1), 'That is the `forms` column. `votes` grows only in a pass where the choice is A.'],
              [[0].concat(column.slice(0, n - 1)), 'That column starts with the row before the loop. Start with the row of the first form.'],
              [others, 'Box 7 asks for A. Count the forms that say A.']
            ])],
            [num('OUTPUT: `votes`', votes, [
              [n - votes, 'That is the number of forms that are not for A.'],
              [n, 'That is the number of forms. `votes` counts only the forms that say A.']
            ]), num('OUTPUT: `forms`', n, [
              [votes, 'That is `votes`. `forms` counts every form of the pile.'],
              [n + 1, 'Box 4 is asked once more than there are forms, but box 6 runs once for each form.']
            ])]
          ], { show: [TABLE(HEAD114, t.rows)] }),
          part('A bigger pile, without a trace: ' + big + ' forms, of which ' + bigVotes + ' say A', [[
            num('times box 4 is asked', v['4'], [
              [big, 'Box 4 is asked once before each form, and once more when no form is left.'],
              [big + 2, 'Box 4 is asked once before each form, and once more when no form is left.'],
              [bigVotes, 'Box 4 is asked for every form, whatever the form says.']
            ]),
            num('times box 6 runs', v['6'], [
              [big + 1, 'Box 6 runs only after box 4 says yes: once for each form.'],
              [bigVotes, 'Box 6 comes before the question about A. It runs for every form.']
            ]),
            num('times box 8 runs', v['8'], [
              [big, 'Box 8 runs only after box 7 says yes.'],
              [big - bigVotes, 'That is the number of forms that do not say A. Box 8 is on the yes arrow of box 7.'],
              [bigVotes + 1, 'Box 8 runs once for each form that says A, and not once more.']
            ])
          ]], { why: 'Box 4 is asked before every form and once more when the pile is empty. That last time the answer is no. Box 6 is on the way of every form. Box 8 is only on the yes arrow of box 7.' })
        ]
      };
    }
  });

  // ----- question 7: from the output back to the pile
  function piles114(n, letters) {   // every pile of n forms
    var out = [[]];
    range(0, n).forEach(function () {
      var next = [];
      out.forEach(function (p) { letters.forEach(function (c) { next.push(p.concat([c])); }); });
      out = next;
    });
    return out;
  }
  function gives114(pile) { return walk114(count114(), pile).outputs[0]; }   // what the chart writes for a pile, such as "3, 5"
  var NTH114 = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'], WORD114 = ['', 'One form', 'Two forms', 'Three forms', 'Four forms', 'Five forms', 'Six forms'];
  kind('B1.1.4', {
    id: 'back', q: 7, land: 2, form: 'Gostan', tag: 'the direction', keeps: 'the chart of the count', of: 60,
    make: function (r) {
      var n = r.pick([4, 5, 6]), at = r.int(1, n), other = r.pick(['B', 'C', 'D']);
      var pile = range(0, n).map(function (i) { return i === at - 1 ? other : 'A'; }), out = gives114(pile);
      // one output that no pile gives, among three that some pile gives
      var f0 = r.int(1, 4), cannot = (f0 + (f0 === 4 ? 2 : r.int(1, 2))) + ', ' + f0;   // never 5, 4: the page asks about that one
      var all, none, mixed, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 back: no four outputs in 5,000 tries');
        all = r.int(2, 7); none = r.int(0, 6); mixed = [r.int(1, 5), 0]; mixed[1] = r.int(mixed[0] + 1, 7);
      } while (mixed.join(', ') === out);
      var can = [
        [all + ', ' + all, range(0, all).map(function () { return 'A'; }), 'A pile of ' + all + ' forms that all say A gives this output.'],
        ['0, ' + none, range(0, none).map(function (i) { return 'BCD'.charAt(i % 3); }), none ? 'A pile of ' + many(none, 'form', 'forms') + ' without a vote for A gives this output.' : 'The empty pile gives this output: box 4 says no at once.'],
        [mixed.join(', '), range(0, mixed[1]).map(function (i) { return i < mixed[0] ? 'A' : 'D'; }), 'A pile of ' + mixed[1] + ' forms, of which ' + (mixed[0] === 1 ? '1 says A' : mixed[0] + ' say A') + ', gives this output.']
      ];
      can.forEach(function (c) { if (gives114(c[1]) !== c[0]) throw new Error('B1.1.4 back: a pile gives ' + c[0]); });
      if (piles114(f0, ['A', 'C']).some(function (p) { return gives114(p) === cannot; })) throw new Error('B1.1.4 back: no pile gives ' + cannot);
      var options = r.shuffle(can.map(function (c) { return c[0]; }).concat([cannot]));
      // how many piles give an output
      var two = r.pick([[2, 0], [3, 0], [3, 1], [3, 2], [4, 3], [3, 1], [3, 2], [4, 3], [2, 2], [4, 4]]), m = two[0], a = two[1], wanted = a + ', ' + m;
      var ways = count113(piles114(m, ['A', 'B', 'C', 'D']), function (p) { return gives114(p) === wanted; });
      var places = count113(piles114(m, ['A', 'C']), function (p) { return gives114(p) === wanted; });   // the ways to place the forms for A
      var forA = a === 1 ? 'form for A' : a + ' forms for A', threes = range(0, m - a).map(function () { return '3'; }).join(' × ');
      return {
        spec: { chart: count114(), forms: n, out: out, at: at, other: other, options: options, two: wanted },
        stem: [
          P('Nobody kept these piles. Work back from the output of the chart.'),
          CHARTS([{ d: count114(), cap: 'The count' }])
        ],
        parts: [
          part(WORD114[n] + ' gave OUTPUT ' + out + '. The ' + NTH114[at] + ' form was a vote for ' + other, [[
            seq('the pile, from the first form to the last', pile, [
              [range(0, n).map(function () { return 'A'; }), 'A pile of ' + n + ' forms that all say A gives OUTPUT ' + n + ', ' + n + '.'],
              [pile.slice().reverse(), 'Count from the first form: the ' + NTH114[at] + ' form is the one for ' + other + '.'],
              [range(0, n).map(function (i) { return i === at - 1 ? 'A' : other; }), 'The output says that ' + (n - 1) + ' of the ' + n + ' forms were for A.']
            ])
          ]], { why: '`votes` is ' + (n - 1) + ' and `forms` is ' + n + ', so one form was not for A. The question names it: the ' + NTH114[at] + ' form, for ' + other + '. Every other form says A.' }),
          part('Someone reports four outputs. One of them comes from no pile at all', [[
            pick('the output that no pile gives', options, cannot, can.map(function (c) { return [c[0], c[2]]; }))
          ]], { why: 'Box 8 runs only in a pass in which box 6 has run. So `votes` is never more than `forms`, and no pile gives ' + cannot + '.' }),
          part(WORD114[m] + ' gave OUTPUT ' + wanted + '. Each form says A, B, C or D', [[
            num('the number of piles that it could have been', ways, (a === m ? [
              [m, 'Every form says A. Change two of them over: is that another pile?'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them give ' + a + ' votes for A.']
            ] : a === 0 ? [
              [1, 'No form says A, but each form can still say B, C or D.'],
              [3 * m, 'The choices of the forms multiply: 3 for the first form, times 3 for the next.'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them have no vote for A.']
            ] : [
              [places, 'That counts the ways to place the ' + forA + ' in the pile. Each other form can say B, C or D.'],
              [Math.pow(3, m - a), 'That counts what the other forms can say. The ' + forA + ' can also lie at different places.'],
              [Math.pow(4, m), 'That is every pile of ' + m + ' forms. Only some of them give ' + many(a, 'vote', 'votes') + ' for A.'],
              [m, 'Write the piles out, one under the other, and count them.']
            ]))
          ]], { why: a === m ? 'Every form must say A, so there is one pile only.'
            : a === 0 ? 'No form says A, so each of the ' + m + ' forms says B, C or D: ' + threes + ' = ' + ways + ' piles.'
              : 'There are ' + many(places, 'way', 'ways') + ' to place the ' + forA + ' in the pile. '
                + (m - a === 1 ? 'The other form says B, C or D: 3 ways.' : 'Each of the other ' + (m - a) + ' forms says B, C or D: ' + threes + ' = ' + Math.pow(3, m - a) + ' ways.')
                + ' ' + places + ' × ' + Math.pow(3, m - a) + ' = ' + ways + ' piles.' })
        ]
      };
    }
  });

  // ----- question 8: the arrow that goes back up joins the flow at the wrong place
  function joined114(box) {   // the chart of the count with both arrows that go back up joining above another box
    var c = count114();
    c.e = c.e.map(function (e) { return (e[0] === '7' || e[0] === '8') && e[1] === '4' ? [e[0], String(box), e[2]] : e; });
    return c;
  }
  function seen114(chart, pile) {   // what the counters see when they try a chart with a pile
    var w = walk114(chart, pile, 400), reads = count113(w.steps, function (s) { return Object.keys(s.read).length > 0; });
    if (w.ended) return { out: w.outputs[0] };
    if (w.why === 'no input') return { waits: reads };   // it has read every form and wants one more
    return { round: reads, forms: w.values.forms > pile.length ? 'grows' : 'stays', votes: w.values.votes > pile.length ? 'grows' : 'stays' };   // round and round without end
  }
  function says114(s, would) {   // the same, in words. would: as a guess of what a chart would do
    if (s.out != null) return (would ? 'give' : 'gives') + ' OUTPUT ' + s.out;
    if (s.waits != null) return would ? 'read every form and then wait for one more' : 'reads ' + (s.waits === 1 ? 'the form' : 'all ' + s.waits + ' forms') + '. Then it waits for one more form and writes nothing';
    if (would) return 'go round without end, with ' + (s.forms === 'grows' ? '`forms` growing and growing' : s.votes === 'grows' ? '`forms` at 1 and `votes` growing and growing' : '`forms` at 1 and `votes` at 0');
    return 'reads the first form and no other. It goes round without end: ' + (s.forms === 'grows' ? '`forms` grows and grows' : s.votes === 'grows' ? '`forms` stays at 1 while `votes` grows and grows' : '`forms` stays at 1 and `votes` at 0');
  }
  var JOINS114 = [2, 3, 5, 6, 7, 8];   // the boxes above which the arrow could join, other than box 4
  kind('B1.1.4', {
    id: 'joins', q: 8, land: 2, form: 'Sabo', tag: 'the bug', keeps: 'every box of the chart', bug: true, of: 60,
    make: function (r) {
      var box, n, pile, saw, alike, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 joins: no pile that shows one fault only in 5,000 tries');
        box = r.pick([2, 2, 3, 3, 3, 5, 5, 6, 6, 7]); n = r.pick([3, 4, 4, 5]); pile = pile114(r, n, r.int(1, n - 1));
        saw = JSON.stringify(seen114(joined114(box), pile));
        alike = JOINS114.filter(function (b) { return JSON.stringify(seen114(joined114(b), pile)) === saw; });
      } while (printed114(pile) || alike.length !== 1 || saw === JSON.stringify(seen114(count114(), pile)));
      // a second pile: without a vote for A, or no form at all
      var empty = r.bool(0.25), n2, second;
      do { n2 = empty ? 0 : r.int(2, 4); second = range(0, n2).map(function () { return r.pick(['B', 'C', 'D']); }); } while (printed114(second));
      var right = seen114(count114(), second), copy = seen114(joined114(box), second), shows = JSON.stringify(right) !== JSON.stringify(copy);
      var does = function (s) { return s.out != null ? 'it writes ' + s.out : s.waits != null ? 'it waits for one more form' : 'it goes round without end'; };
      var options = (empty ? ['it writes 0, 0'] : ['it writes 0, ' + n2, 'it writes 0, 0']).concat(['it waits for one more form', 'it goes round without end']);
      var verdict = ['it shows the fault', 'it hides the fault'];
      var called = empty ? 'the empty pile: no form at all' : 'the pile ' + second.join(', ');
      var why = empty ? 'With the empty pile, box 4 says no at once. The flow never comes to the arrow that goes back up, so the copy does what the right chart does. A pile shows a fault only if it sends the flow through the faulty part.'
        : box === 3 ? 'The copy sets `votes` back to 0 after every form. In a pile without a vote for A, `votes` is 0 anyway, so both charts write ' + right.out + '. The fault stays hidden.'
          : box === 2 ? 'The copy sets both counts back to 0 after every form, so it writes 0, 0. The right chart writes ' + right.out + '. This pile shows the fault.'
            : box === 5 ? 'The copy never asks again whether a form is left. After the last form it waits for another one, with any pile that holds a form.'
              : box === 6 ? 'After the first form the copy never comes back to boxes 4 and 5. It counts that form again and again, with any pile that holds a form.'
                : 'After the first form the copy asks the question of box 7 again and again. With any pile that holds a form it never ends.';
      return {
        spec: { chart: count114(), pile: pile, seen: JSON.parse(saw), second: second },
        stem: [
          P('A copy of this chart goes on the notice board. Every box of the copy is right, but the arrow that goes back up joins the flow above another box, not above box 4.'),
          CHARTS([{ d: count114(), cap: 'The right chart' }]),
          P('With the pile ' + pile.join(', ') + ' the copy ' + says114(JSON.parse(saw)) + '.')
        ],
        parts: [
          part('Find the fault', [[
            num('the box above which the arrow joins the flow in the copy', box, [[4, 'That is where the arrow joins in the right chart. The copy does something else.']].concat(
              JOINS114.filter(function (b) { return b !== box; }).map(function (b) { return [b, 'If the arrow joined above box ' + b + ', the copy would ' + says114(seen114(joined114(b), pile), true) + '.']; })))
          ]], { why: box === 2 ? 'Both counts end at 0, though the pile holds ' + n + ' forms. So boxes 2 and 3 run again after every form: the arrow joins above box 2.'
            : box === 3 ? '`forms` is right, but `votes` ends at 0 though the pile holds a vote for A. So box 3 runs again after every form, and box 2 does not: the arrow joins above box 3.'
              : box === 5 ? 'The copy reads every form but never comes to the OUTPUT box. After each form it goes straight to INPUT and does not ask whether a form is left: the arrow joins above box 5, under the question of box 4.'
                : box === 6 ? 'No second form is read, so box 5 is not in the round. `forms` grows, so box 6 is: the arrow joins above box 6.'
                  : 'No second form is read and `forms` stays at 1, so boxes 5 and 6 are not in the round. `votes` stays at 0, so box 8 is not in it either. Only the question of box 7 is asked again and again: the arrow joins above box 7.' }),
          part('The counters also try the copy with ' + called, [[
            pick('what the copy does with this pile', options, does(copy), options.map(function (o) { return [o, 'Follow the copy with a finger, form by form, with the arrow where you found it.']; })),
            pick('what this pile does to the fault', verdict, verdict[shows ? 0 : 1], [[verdict[shows ? 1 : 0], 'Work out what the right chart does with this pile. Then compare the two.']])
          ]], { why: why })
        ]
      };
    }
  });

  // ----- question 10: the largest of four counts, and which scheme wins a tie
  function best114(sign) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'best ← 0\ni ← 1'], 3: [0, 2, 'ask', 'i ≤ 4 ?'], 4: [0, 3, 'io', 'INPUT count'], 5: [0, 4, 'ask', 'count ' + sign + ' best ?'],
        6: [0, 5, 'box', 'best ← count\nwinner ← i'], 7: [0, 6, 'box', 'i ← i + 1'], 8: [3.7, 2, 'io', 'OUTPUT winner, best'], 9: [3.7, 3, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', 'yes'], ['3', '8', 'no'], ['4', '5', ''], ['5', '6', 'yes'], ['5', '7', 'no', { via: [[1.95, 4], [1.95, 5.5]], join: [0, 5.5] }], ['6', '7', ''],
        ['7', '3', '', { via: [[0, 6.5], [-2.0, 6.5], [-2.0, 1.5]], join: [0, 1.5] }], ['8', '9', '']], gap: { 1: 4.8, 5: 4.6 } };
  }
  var BEST114 = ['i', 'count', 'best', 'winner'];
  kind('B1.1.4', {
    id: 'best', q: 10, land: 3, form: 'Trace', tag: 'the job', keeps: 'the chart of the winner', of: 60,
    make: function (r) {
      var counts, top, sort, tries = 0, tie;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 best: no four counts in 5,000 tries');
        sort = r.pick(['top', 'top', 'top', 'under', 'none']);
        top = r.int(19, 36);
        if (sort === 'top') counts = r.shuffle([top, top, r.int(3, top - 2), r.int(3, top - 2)]);
        else if (sort === 'under') { tie = r.int(5, top - 3); counts = r.shuffle([top, tie, tie, r.int(3, top - 2)]); } else counts = r.shuffle([top, r.int(3, top - 2), r.int(3, top - 2), r.int(3, top - 2)]);
      } while (sum(counts) > 96 || sameList(counts, [31, 22, 31, 9]) || count113(counts, function (c) { return c === top; }) !== (sort === 'top' ? 2 : 1)
        || (sort === 'none' && once113(counts).length !== 4) || (sort === 'top' && counts[2] === counts[3] && counts[2] !== top && r.bool(0.8)));
      var w = walk114(best114('>'), counts), rows = CHART.table(w, '3', BEST114), w2 = walk114(best114('≥'), counts);
      var table = rows.map(function (x) { return [String(x.i), String(x.count), String(x.best), String(x.winner), x.OUTPUT]; });
      var bests = rows.slice(1).map(function (x) { return x.best; }), winners = rows.slice(1).map(function (x) { return x.winner; });
      var out = w.outputs[0].split(', ').map(Number), out2 = w2.outputs[0].split(', ').map(Number);
      var later = range(0, 4).map(function (i) { var m = most111(counts.slice(0, i + 1)); return counts.slice(0, i + 1).lastIndexOf(m) + 1; });   // the winner column if an equal count passed too
      var first = counts.indexOf(top) + 1, last = counts.lastIndexOf(top) + 1;
      var under = counts.filter(function (c) { return c !== top && counts.indexOf(c) !== counts.lastIndexOf(c); })[0];   // a count that two schemes share, under the largest
      return {
        spec: { chart: best114('>'), counts: counts },
        stem: [
          P('This chart takes the counts of schemes A to D in turn and names a winner. Scheme A is number 1. The counts are ' + counts.join(', ') + '.'),
          CHARTS([{ d: best114('>'), cap: 'The winner' }])
        ],
        parts: [
          part('Trace the chart for these four counts', [
            [seq('the `best` column after each count, from top to bottom', bests, [
              [counts, 'That is the `count` column. `best` changes only when box 5 says yes.'],
              [[0].concat(bests.slice(0, 3)), 'That column starts with the row before the loop. Start with the row of the first count.']
            ])],
            [seq('the `winner` column after each count, from top to bottom', winners, [
              [[1, 2, 3, 4], '`winner` takes the value of `i` only when box 5 says yes.'],
              [[2, 3, 4, 5], 'That is the `i` column. `winner` takes the value of `i` only when box 5 says yes.'],
              [later, 'Box 5 asks `count > best`. A count that is equal to `best` does not pass.']
            ])],
            [num('OUTPUT: `winner`', out[0], [
              [last, first !== last ? 'Schemes ' + first + ' and ' + last + ' both have ' + top + '. Box 5 lets only a larger count pass, so the earlier scheme stays.' : null],
              [top, 'That is `best`. `winner` is the number of the scheme.'],
              [5, 'That is `i` at the end. `winner` is the scheme that holds the largest count.']
            ].filter(function (x) { return x[1]; })), num('OUTPUT: `best`', out[1], [
              [counts[3], 'That is the last count. `best` holds the largest count so far.'],
              [out[0], 'That is `winner`. `best` holds the largest count.']
            ])]
          ], { show: [TABLE(['`i`', '`count`', '`best`', '`winner`', 'OUTPUT'], table)] }),
          part('The same counts, with ≥ in place of > in box 5', [[
            num('OUTPUT: `winner`, with ≥', out2[0], [
              [first, first !== last ? 'With ≥, a count that is equal to `best` passes too. Which scheme with ' + top + ' comes later?' : null],
              [under ? counts.lastIndexOf(under) + 1 : null, 'Two schemes have ' + under + ', but `best` is larger by then. An equal count passes box 5 only if it is equal to `best`.'],
              [4, 'With ≥, a count passes only if it is at least as large as `best`. Is the last count that large?']
            ].filter(function (x) { return x[1]; })),
            num('OUTPUT: `best`, with ≥', out2[1], [[counts[3], 'That is the last count. `best` still holds the largest count.']])
          ]], { why: first !== last ? 'Schemes ' + first + ' and ' + last + ' both have ' + top + '. With >, the later one does not pass box 5, so scheme ' + first + ' stays. With ≥ it passes, so scheme ' + last + ' is named. `best` is ' + top + ' both ways.'
            : 'Only one scheme has the largest count, ' + top + '. An equal count passes box 5 only if it is equal to `best`, and no later count is. So the output stays the same.' })
        ]
      };
    }
  });

  // ----- question 11: a game that ends when one player is left
  function chairs114(test, step) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'io', 'INPUT players'], 3: [0, 2, 'box', 'rounds ← 0'], 4: [0, 3, 'ask', test + ' ?'], 5: [0, 4, 'box', 'players ← players − ' + step],
        6: [0, 5, 'box', 'rounds ← rounds + 1'], 7: [0, 6, 'io', 'OUTPUT rounds'], 8: [0, 7, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '5', 'yes'], ['4', '7', 'no', { via: [[2.6, 3], [2.6, 6]] }], ['5', '6', ''], ['6', '4', '', { via: [[0, 5.5], [-2.35, 5.5], [-2.35, 2.5]], join: [0, 2.5] }], ['7', '8', '']],
      gap: { 2: 4.8, 5: 4.4 } };
  }
  kind('B1.1.4', {
    id: 'chairs', q: 11, land: 3, form: 'Predict', tag: 'the game', keeps: 'the shape of the chart', of: 60,
    make: function (r) {
      var step, test, small, large, odd, chart, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 chairs: no new game in 5,000 tries');
        step = r.pick([1, 2]); test = r.pick(['players ≠ 1', 'players > 1']);
        small = step === 1 ? r.int(3, 7) : r.pick([5, 7, 9]);
        large = step === 1 ? r.int(18, 60) : 2 * r.int(10, 30) + 1;
        odd = step === 1 ? 0 : r.pick([0, 4, 6, 8]);
      } while (step === 1 && test === 'players ≠ 1' && (small === 4 || large === 30));   // the game of the page, with its own numbers
      chart = chairs114(test, step);
      var a = walk114(chart, [small]), b = walk114(chart, [large], 2000), c = walk114(chart, [odd], 300);
      var w1 = Number(a.outputs[0]), w2 = Number(b.outputs[0]), asked = CHART.visits(a)['4'];
      var half = odd / step, options = odd === 0 ? ['it writes 0', 'it writes 1', 'it never ends'] : ['it writes ' + (half - 1), 'it writes ' + half, 'it never ends'];
      var does = c.ended ? 'it writes ' + c.outputs[0] : 'it never ends';
      var down = [], p = odd;
      while (down.length < 5 && (down.length === 0 || p + step > 1)) { down.push(nf(p)); p -= step; }   // the values that players takes on its way down
      if (!a.ended || !b.ended || options.indexOf(does) < 0) throw new Error('B1.1.4 chairs: the three runs');
      var story = step === 1 ? 'Musical chairs at the void deck. In every round the music stops, one player finds no chair, and that player is out. The game ends when one player is left.'
        : 'Musical chairs at the void deck, in a hurry: two chairs are taken away before every round. When the music stops, two players find no chair, and both are out. The game ends when one player is left.';
      return {
        spec: { chart: chart, small: small, large: large, odd: odd },
        stem: [
          P(story),
          CHARTS([{ d: chart, cap: 'Musical chairs' }])
        ],
        parts: [
          part('Trace the chart for ' + small + ' players', [[
            num('OUTPUT for ' + small + ' players', w1, [
              [w1 + 1, 'When `players` is 1 the question of box 4 says no, and the game is over. No round is counted for the last player.'],
              [small, 'That is the number of players. The chart writes `rounds`.'],
              [step === 2 ? small - 1 : null, 'Two players are out in every round.']
            ]),
            num('times box 4 is asked', asked, [
              [asked - 1, 'Box 4 is asked once before each round, and once more at the end. That last time the answer is no.'],
              [asked + 1, 'Box 4 is asked once before each round, and once more at the end.']
            ])
          ]], { why: '`players` goes ' + range(0, w1 + 1).map(function (i) { return small - i * step; }).join(', ') + ': ' + many(w1, 'round', 'rounds') + '. Box 4 is asked before each round, and once more when `players` is 1.' }),
          part('Without a trace', [[
            num('OUTPUT for ' + large + ' players', w2, [
              [large, 'The game ends when one player is left, not when none is left.'],
              [step === 2 ? large - 1 : null, 'Two players are out in every round.'],
              [w2 + 1, 'No round is counted for the last player.'],
              [w2 - 1, 'Try your rule with ' + small + ' players, which you traced.']
            ])
          ]], { why: (step === 1 ? 'Each round takes one player out, and one player stays: ' + large + ' ' + MINUS + ' 1 = ' + w2 + ' rounds.'
            : 'Each round takes two players out, and one player stays: (' + large + ' ' + MINUS + ' 1) ÷ 2 = ' + w2 + ' rounds.') + ' The chart works out the number of rounds in a game.' }),
          part('Someone types ' + odd + ' for `players`', [[
            pick('what the chart does for `players` = ' + odd, options, does, c.ended
              ? [['it never ends', odd === 0 ? 'The question is `' + test + ' ?`. Is 0 more than 1?' : 'Follow `players` down: ' + down.join(', ') + '. The question is `' + test + ' ?`.']]
                .concat(options.map(function (o) { return [o, 'Count one round for each time the question of box 4 says yes.']; }))
              : options.map(function (o) { return [o, odd === 0 ? 'The question is `' + test + ' ?`. 0 is not 1, so the answer is yes. What is `players` after that round?' : 'Follow `players` down: ' + down.join(', ') + '. Is it ever 1?']; }))
          ]], { why: c.ended ? (odd === 0 ? '0 is not more than 1, so the question says no at once. The chart writes 0 and ends.' : '`players` goes ' + down.join(', ') + '. With ' + down[down.length - 1] + ' the question `' + test + ' ?` says no, after ' + many(Number(c.outputs[0]), 'round', 'rounds') + '.')
              + ' With > the chart ends for every number, also for one that the game does not allow.'
            : (odd === 0 ? '0 is not 1, so the question says yes. Then `players` is ' + MINUS + step + ', then ' + MINUS + 2 * step + ': it gets further from 1 and never is 1.' : '`players` goes ' + down.join(', ') + ' and on down. It jumps over 1 and never is 1.')
              + ' A question with ≠ ends the loop only if the count lands on that one value. The question `players > 1 ?` would end it for every number.' })
        ]
      };
    }
  });

  // ----- question 12: two ways out of a game, and the calls that lead to each
  function wolf114(far) {
    return { n: { 1: [0, 0, 'end', 'START'], 2: [0, 1, 'box', 'steps ← 0'], 3: [0, 2, 'io', 'INPUT call'], 4: [0, 3, 'ask', 'call = 0 ?'], 5: [0, 4, 'box', 'steps ← steps + call'], 6: [0, 5, 'ask', 'steps ≥ ' + far + ' ?'],
        7: [3.6, 3, 'io', 'OUTPUT "run"'], 8: [3.6, 5, 'io', 'OUTPUT "tag"'], 9: [3.6, 6, 'end', 'END'] },
      e: [['1', '2', ''], ['2', '3', ''], ['3', '4', ''], ['4', '7', 'yes'], ['4', '5', 'no'], ['5', '6', ''], ['6', '8', 'yes'], ['6', '3', 'no', { via: [[0, 6], [-2.25, 6], [-2.25, 1.5]], join: [0, 1.5] }],
        ['7', '9', '', { via: [[5.3, 3], [5.3, 6]] }], ['8', '9', '']], gap: { 1: 4.8 } };
  }
  function calls114(r, far, tag) {   // the calls of one game. tag: the players reach the wolf. If not, a call of 0 comes first
    var calls = [], steps = 0, c;
    for (;;) {
      c = r.int(2, 9);
      if (steps + c >= far) { if (tag) { calls.push(c); break; } if (calls.length >= 2) break; continue; }
      calls.push(c); steps += c;
      if (!tag && calls.length >= 2 && (calls.length === 4 || r.bool(0.5))) break;
    }
    if (calls.length > 5) return calls114(r, far, tag);   // too long to follow by hand: once more
    if (tag && r.bool(0.4)) calls.push(r.int(2, 9));   // a call that nobody hears: the game is over
    return calls.concat([0]);
  }
  function short114(r, far, least, most) {   // calls that leave the players between least and most steps from the wolf, with the game still on
    var calls, s, tries = 0;
    do {
      if (++tries > 5000) throw new Error('B1.1.4 wolf: no calls in 5,000 tries');
      calls = range(0, r.int(2, 3)).map(function () { return r.int(2, 9); }); s = sum(calls);
    } while (far - s < least || far - s > most);
    return calls;
  }
  kind('B1.1.4', {
    id: 'wolf', q: 12, land: 3, form: 'Gostan', tag: 'the exits', keeps: 'the chart of the game', of: 60,
    make: function (r) {
      var far = r.pick([15, 18, 24, 25, 30]), chart = wolf114(far), games, tags, tries = 0;
      do {
        if (++tries > 5000) throw new Error('B1.1.4 wolf: no two games in 5,000 tries');
        tags = [r.bool(), r.bool()];
        games = [calls114(r, far, tags[0]), calls114(r, far, tags[1])];
      } while (sameList(games[0], games[1]) || (!tags[0] && !tags[1] && r.bool(0.8)));
      var played = games.map(function (g) {
        var w = walk114(chart, g);
        return { out: w.outputs[0], steps: w.values.steps, read: count113(w.steps, function (s) { return Object.keys(s.read).length > 0; }) };
      });
      var before = short114(r, far, 2, 9), close = short114(r, far, 3, 10);
      var hours = range(1, 13), tagAt = hours.filter(function (h) { var w = walk114(chart, before.concat([h])); return w.ended && w.outputs[0] === 'tag'; })[0];
      var still = hours.filter(function (h) { return !walk114(chart, close.concat([h])).ended; }), near = still[still.length - 1];
      var game = function (i) {
        var g = games[i], d = played[i], here = 'Game ' + (i + 1) + ': ', total = sum(g);
        return [
          pick('game ' + (i + 1) + ': OUTPUT', ['run', 'tag'], d.out, [[d.out === 'run' ? 'tag' : 'run', here + 'add the calls one by one. Which comes first: a call of 0, or `steps` of ' + far + ' or more?']]),
          num('game ' + (i + 1) + ': `steps` at the end', d.steps, [
            [total !== d.steps ? total : null, here + 'the game ends at the first exit. The calls after that are never read.'],
            [far, here + 'box 6 asks whether `steps` is ' + far + ' or more. Add the calls that were read.']
          ]),
          num('game ' + (i + 1) + ': calls read', d.read, [
            [g.length !== d.read ? g.length : null, here + 'the game ends at the first exit. The calls after that are never read.'],
            [d.read - 1, here + (d.out === 'run' ? 'the call of 0 is read too: box 3 reads it before box 4 asks about it.' : 'count every call that box 3 reads, also the one that takes the players to the wolf.')]
          ])
        ];
      };
      return {
        spec: { chart: chart, games: games, before: before, close: close },
        stem: [
          P('"What\'s the time, Mr Wolf?" The wolf stands ' + far + ' steps away and calls an hour. The players take that many steps. On "dinner time", a call of 0, they run. A player who gets to the wolf first tags it.'),
          CHARTS([{ d: chart, cap: 'Mr Wolf' }]),
          TABLE(['game', 'the calls, in order'], games.map(function (g, i) { return [String(i + 1), g.join(', ')]; }))
        ],
        parts: [
          part('Follow the two games', [game(0), game(1)], { rule: 'One mark for each game.',
            show: [TABLE(['game', 'OUTPUT', '`steps` at the end', 'calls read'], played.map(function (d, i) { return [String(i + 1), d.out, String(d.steps), String(d.read)]; }))],
            why: played.map(function (d, i) {
              var g = games[i], added = g.slice(0, d.out === 'tag' ? d.read : d.read - 1), unread = g.length - d.read;
              return 'Game ' + (i + 1) + ': ' + added.join(' + ') + ' = ' + d.steps + '. ' + (d.out === 'tag'
                ? 'That is ' + far + ' or more, so box 6 says yes: "tag" after ' + many(d.read, 'call', 'calls') + '. The ' + (unread === 1 ? 'last call is' : 'last ' + unread + ' calls are') + ' never read.'
                : 'That is under ' + far + '. Then the call of 0 is read, and box 4 says yes: "run". All ' + d.read + ' calls are read.');
            }).join(' ') }),
          part('After the calls ' + before.join(', ') + ', the next call ends the game with "tag"', [[
            num('the smallest hour that it can be', tagAt, [
              [tagAt - 1, 'With that hour the players are still one step short of the wolf.'],
              [tagAt + 1, 'A smaller hour takes the players to the wolf as well.'],
              [far, 'The players have taken some steps already. How many more do they need?']
            ])
          ]], { why: 'The players have taken ' + before.join(' + ') + ' = ' + sum(before) + ' steps. They need ' + far + ' ' + MINUS + ' ' + sum(before) + ' = ' + tagAt + ' more for box 6 to say yes.' }),
          part('After the calls ' + close.join(', ') + ', the wolf wants the players as near as can be, with the game still on', [[
            num('the hour that the wolf calls', near, [
              [near + 1, 'With that hour `steps` is ' + far + ', box 6 says yes, and the game ends with "tag".'],
              [near - 1, 'One hour more still leaves the players short of the wolf.'],
              [0, 'A call of 0 is dinner time: the game ends with "run".']
            ])
          ]], { why: 'The players have taken ' + close.join(' + ') + ' = ' + sum(close) + ' steps. A call of ' + (near + 1) + ' would make ' + far + ', and the game would end. So the wolf calls ' + near + ', and the players stand 1 step away.' })
        ]
      };
    }
  });

  // ===== more kinds above this line =====

  // ---------- a flat with a script of its own ----------
  // The kinds of Blk 1 (A1) and Blk 6 (B3) stand in site/fresh/<door>.js, one script for each flat, and a page loads only its own. Such a
  // script is a function of this kit: (function (kinds) { ... })(function (K) { K.kind('B3.1.1', { ... }); }).
  var OWN = {};   // the listings of such a flat: { py: { name: lines }, jv: { name: lines } }
  // A typed line counts as on the stairs: a line of Java with or without its semicolon, and a head with or without its brace or colon
  function spare(forms) {
    var out = [];
    forms.forEach(function (f) { [f, f.replace(/\s*[;{:]\s*$/, '')].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); });
    return out;
  }
  var KIT = {
    kind: kind, part: part, num: num, pick: pick, seq: seq, text: text, words: words, said: said, held: held, sameWidth: sameWidth,
    typedCode: function (l, forms, wrong, shown) { return typedCode(l, spare(forms), wrong, shown); },
    P: P, TABLE: TABLE, ROW: ROW, LINES: LINES, nf: nf, many: many, list: list, sum: sum, range: range, sorted: sorted, sameList: sameList,
    // a typed line of a class box: a line of code in the notation of the diagram. Its boxes have one width
    typedLine: function (l, forms, wrong, shown) { var f = typedCode(l, forms, wrong, shown); f.uml = true; f.w = 'line'; return f; },
    UML: function (items, cap) { var b = { t: 'uml', items: items }; if (cap) b.cap = cap; return b; },   // pictures as site/uml.js draws them
    edited: edited,
    // a box for SQL, one mark. lines: the model, a clause to a line. more: { db, kind, order, start, before, bad }, as the head of
    // site/sql-judge.js has them. Without more, a query on the rows of the cards. The second answer comes from tools/sql_rows.py
    SQL: function (l, lines, more) { var f = { k: 'sql', l: l, db: 'cards', kind: 'query', lines: lines }, key; for (key in more) f[key] = more[key]; return f; },
    // the listings that this flat prints, by the names that they have in typeset/gen without "py_" and "jv_". Gives back CODE for them
    listings: function (code, py, jv) { OWN[code] = { py: py, jv: jv || {} }; return function (name, more) { return listing(name, py[name], (jv || {})[name], more); }; }
  };

  var FRESH = {
    kinds: function (code) { // what the page shows of each kind before a question is made
      return (KINDS[code] || []).map(function (k) {
        if (k.list && !k.order) { k.order = chance(hash(code + '/' + k.id)).shuffle(k.list); k.of = k.order.length; }
        return { id: k.id, q: k.q, p: k.p || '', land: k.land, form: k.form, tag: k.tag, keeps: k.keeps, of: k.of, bug: !!k.bug };
      });
    },
    flats: function () { return Object.keys(KINDS); },
    codeForm: codeForm, codeTokens: codeTokens,   // for tools/check-site.js
    make: make,
    code: { py: PY, jv: JV }, own: OWN,
    dishes: DISHES, kit: KIT
  };
  if (node) module.exports = FRESH; else root.SSBD_FRESH = FRESH;
})(typeof window !== 'undefined' ? window : this);
