/* The second check of a code lab. When the output of a mission is right, Bit runs the learner's own program again with different data,
   so that printing the answer is not enough. One or more tests per lab, kept by activity id.

   A test has `with` (what Bit changed, in words), `expect` (lines that must then appear), and one of:
     swap   [[find, replace], …]  changes data in the learner's source. Spaces and quote style do not matter. A list of finds means any of them.
                                  Every find must be there: a learner who removed the line is asked to put it back.
     stdin  'text'                other input for a Python program that uses input(); its Java version, which has no input, uses `java` swaps
     calls  [[label, py, java, value], …]  calls the learner's functions after the program has run, and compares `label = value`
     code   { py, java }          the same, for code that prints by itself
   `py` and `java` can hold swaps for one language only. `not` lists text that must not appear. `tip` replaces the general advice.
   The same file runs in the browser and in tools/check-labs.js, which proves that every reference solution passes and that a starter
   with the answers typed in does not. */
(function (G) {
  'use strict';
  const T = {
    'A4.3.2/c1': [{ with: 'a new song at (4, 6)', py: [['new_song = (5, 6)', 'new_song = (4, 6)']], java: [['newSong = {5, 6}', 'newSong = {4, 6}']], expect: ['K=3 says: Chill'] }],
    'A4.3.3/c1': [{ with: 'counts from another model', swap: [['tp = 30', 'tp = 8'], ['fp = 10', 'fp = 2'], ['fn = 20', 'fn = 8'], ['tn = 940', 'tn = 82']], expect: ['Precision: 0.8', 'Recall: 0.5', 'F1: 0.62'] }],
    'B1.1.2/c1': [{ with: 'a queue that starts at 1 and grows by 3', swap: [['start = 5', 'start = 1'], ['step = 9', 'step = 3']], expect: ['1 4 7 10 13'], tip: 'Change the two numbers at the top and let the loop do the rest.' }],
    'B1.1.4/c1': [{ with: 'N = 7', stdin: '7', java: [['N = 5', 'N = 7']], expect: ['16'] }],
    'B2.1.1/c1': [{ with: 'a high score of 99, then a call to reset()', calls: [['High score after reset', 'high_score', 'Main.highScore', 0]], before: { py: 'high_score = 99\nreset()', java: 'Main.highScore = 99; Main.reset();' } }],
    'B2.1.2/c1': [{ with: 'a teacher’s email address', swap: [['"mira.tan@student.school.sg"', '"arjun.nair@teacher.school.sg"']], expect: ['ANAIR', 'teacher'] }],
    'B2.1.2/c2': [{ with: 'the name Siti Rahman', swap: [['"Mira Tan"', '"Siti Rahman"']], expect: ['Sian#11'] }],
    'B2.1.3/c1': [{ with: '12 and 4, which should divide without any trouble', stdin: '12\n4', java: [['{"12", "0"}', '{"12", "4"}']], expect: ['Answer: 3', 'Calculator finished.'], not: ['divide by zero'] }],
    'B2.1.4/c2': [{ with: 'other scores', swap: [['45, 80, 50, 67, 30', '50, 49, 90, 50, 10, 75']], expect: ['Passes: 4'] }],
    'B2.2.1/c1': [{ with: 'a longer waiting list', swap: [['"Ali", "Bea", "Chen", "Dev"', '"Ali", "Zoe", "Chen", "Dev", "Fay"']], expect: ['Now waiting: 5', 'First in line: Zoe'] }],
    'B2.2.2/c0': [{ with: 'a different club list', py: [['"Ali", "Bea", "Chen", "Dev"', '"Hana", "Bea", "Dev", "Ken"']], java: [['club.add("Dev")', 'club.add("Ken")'], ['club.add("Chen")', 'club.add("Dev")'], ['club.add("Ali")', 'club.add("Hana")']], expect: ['0 Hana', '1 Ken', '2 Eli'], tip: 'Take one person out by index and Dev out by name.' }],
    'B2.2.2/c1': [{ with: 'some different marks', swap: [['6, 9, 7', '0, 9, 7'], ['9, 9, 10', '9, 9, 6']], expect: ['Quiz 1 average: 5.33', 'Quiz 3 average: 7.33'] }],
    'B2.2.3/c1': [{ with: 'other brackets', calls: [['<<>>', '"ok" if balanced("<<>>") else "broken"', '(Main.balanced("<<>>") ? "ok" : "broken")', 'ok'], ['{<[()]>}', '"ok" if balanced("{<[()]>}") else "broken"', '(Main.balanced("{<[()]>}") ? "ok" : "broken")', 'ok'], ['<{>}', '"ok" if balanced("<{>}") else "broken"', '(Main.balanced("<{>}") ? "ok" : "broken")', 'broken'], ['<', '"ok" if balanced("<") else "broken"', '(Main.balanced("<") ? "ok" : "broken")', 'broken']] }],
    'B2.2.4/c1': [{ with: 'jobs in another order', swap: [['"Mira-essay", "Ali-poster", "T:worksheet", "Bea-notes"', '"Ali-poster", "Bea-notes", "Mira-essay", "T:quiz"']], expect: ['1. Printing T:quiz', '2. Printing Ali-poster', '3. Printing Bea-notes', '4. Printing Mira-essay'] }],
    'B2.3.1/c1': [{ with: '$20', stdin: '20', java: [['sgd = 50', 'sgd = 20']], expect: ['1800 yen'] }],
    'B2.3.2/c1': [
      { with: 'a 13-year-old who is not a student, on a Monday', stdin: '13\nn\nMon', java: [['age = 15', 'age = 13'], ['student = true', 'student = false'], ['day = "Tue"', 'day = "Mon"']], expect: ['Ticket price: $9'] },
      { with: 'a 20-year-old student, on a Monday', stdin: '20\ny\nMon', java: [['age = 15', 'age = 20'], ['day = "Tue"', 'day = "Mon"']], expect: ['Ticket price: $10'] },
      /* both sides of both ends of the teen price */
      ...[[12, 14], [19, 9], [20, 14]].map(([age, price]) => ({ with: 'a ' + age + '-year-old who is not a student, on a Monday', stdin: age + '\nn\nMon', java: [['age = 15', 'age = ' + age], ['student = true', 'student = false'], ['day = "Tue"', 'day = "Mon"']], expect: ['Ticket price: $' + price], tip: 'The teen price is for 13 to 19, and both of those ages count.' }))],
    'B2.3.3/c1': [{ with: 'a player who needs only two guesses', stdin: '10\n42', java: [['{50, 25, 37, 42}', '{10, 42}']], expect: ['Guesses: 2'] }],
    'B2.3.3/c2': [{ with: '+ in place of ×', swap: [[['row * col', 'col * row'], '(row + col)']], expect: ['3 4 5 6 7', '6 7 8 9 10'], tip: 'Keep one row * col inside two loops, and let the loops do the work.' }],
    'B2.3.4/c1': [{ with: 'scores right on the borders', calls: [[80, 'A'], [79, 'B'], [65, 'B'], [64, 'C'], [50, 'C'], [49, 'F']].map(([n, g]) => ['Grade for ' + n, 'letter_grade(' + n + ')', 'Main.letterGrade(' + n + ')', g]) }],
    /* the total alone cannot tell the right pairs from the wrong ones, so this looks at who met whom (either order of a pair is fine) */
    'B2.4.1/c1': [{ with: '7 students, and a list of who met whom', py: [['n = 10', 'n = 7'], ['met.append', 'met.append']], java: [['n = 10', 'n = 7'], ['met.add', 'met.add']],
      code: {
        py: '_p = [(min(a, b), max(a, b)) for a, b in met]\n_all = [(a, b) for a in range(7) for b in range(a + 1, 7)]\nprint("Students who met themselves:", sum(a == b for a, b in _p))\nprint("Pairs that never met:", sum(x not in _p for x in _all))\nprint("Pairs that met more than once:", sum(_p.count(x) > 1 for x in _all))\nprint("Meetings:", len(met))',
        java: 'int[][] c = new int[7][7]; int self = 0, never = 0, twice = 0; for (int[] p : Main.met) { if (p[0] == p[1]) { self++; } else { c[Math.min(p[0], p[1])][Math.max(p[0], p[1])]++; } } for (int u = 0; u < 7; u++) { for (int v = u + 1; v < 7; v++) { if (c[u][v] == 0) { never++; } if (c[u][v] > 1) { twice++; } } } System.out.println("Students who met themselves: " + self); System.out.println("Pairs that never met: " + never); System.out.println("Pairs that met more than once: " + twice); System.out.println("Meetings: " + Main.met.size());' },
      expect: ['Students who met themselves: 0', 'Pairs that never met: 0', 'Pairs that met more than once: 0', 'Meetings: 21'], tip: 'Write down who student 0 meets, then student 1. Did anyone meet themselves? Which two never met?' }],
    'B2.4.2/c0': [{ with: 'other backpacks', tip: 'If an item is there twice, the first one counts. Say “not found” only after checking every item. In Java, compare text with .equals: == asks whether two strings are the same object, not the same letters.', calls: [
      [[], 'torch', -1], [['torch'], 'torch', 0], [['map', 'key', 'torch'], 'torch', 2], [['key', 'torch', 'torch'], 'torch', 1], [['map', 'key', 'key'], 'key', 1], [['map', 'key'], 'crown', -1]]
      .map(([bag, t, n]) => ['find ' + t + ' in ' + (bag.length ? bag.join(', ') : 'an empty bag'), 'find(' + JSON.stringify(bag) + ', "' + t + '")', 'Main.find(new String[]{' + bag.map(x => '"' + x + '"').join(', ') + '}, new String("' + t + '"))', n]) }],
    'B2.4.2/c1': [{ with: 'another sorted list', code: { py: 'binary_search([102, 104, 106, 108, 110, 112, 114], 104)', java: 'Main.binarySearch(new int[]{102, 104, 106, 108, 110, 112, 114}, 104);' }, expect: ['Checking 108', 'Checking 104'] }],
    'B2.4.3/c1': [{ with: 'a list with one number out of place', code: { py: 'b = [5, 1, 2, 3, 4]\nb = bubble_sort(b) or b\nprint("Sorted:", "yes" if b == [1, 2, 3, 4, 5] else "no")', java: 'double[] b = {5, 1, 2, 3, 4}; Main.bubbleSort(b); System.out.println("Sorted: " + (java.util.Arrays.equals(b, new double[]{1, 2, 3, 4, 5}) ? "yes" : "no"));' }, expect: ['Passes used: 2', 'Sorted: yes'], tip: 'The first pass moves the 5 to the end. The second makes no swaps, so it should be the last.' }],
    'B2.4.3/c2': [{ with: 'another week of rain', swap: [['12, 0, 7, 0, 25, 3, 0', '0, 4, 0, 31, 0, 8, 0']], expect: ['Dry days: 4', 'Wettest: 31'] }],
    'B2.4.4/c1': [{ with: 'other values of n', calls: [[1, 1], [4, 10], [10, 55]].map(([n, s]) => ['Sum to ' + n, 'sum_to(' + n + ')', 'Main.sumTo(' + n + ')', s]) }],
    'B2.4.4/c2': [{ with: 'other scores', swap: [['42, 7, 19, 73, 3, 28', '5, 50, 2, 30']], expect: ['[50, 30, 5, 2]'] }],
    'B2.4.5/c1': [{ with: 'other words', calls: [['desserts', 'stressed'], ['ab', 'ba'], ['x', 'x']].map(([w, r]) => ['reverse of ' + w, 'reverse("' + w + '")', 'Main.reverse("' + w + '")', r]) }],
    'B2.4.5/c2': [{ with: 'other places in the sequence', calls: [[2, 1], [9, 34], [15, 610]].map(([n, v]) => ['fib of ' + n, 'fib(' + n + ')', 'Main.fib(' + n + ')', v]) }],
    'B2.5.1/c1': [{ with: 'a better score for Siti', swap: [['Siti,140', 'Siti,160']], expect: ['Mira scored 120', 'Siti scored 160', 'Dev scored 155', 'Champion: Siti 160'], not: ['Champion: Dev 155'] }],
    'B3.1.3/c1': [{ with: 'one more pet', before: { py: 'Pet("Bit")', java: 'new Pet("Bit");' }, calls: [['Answer', 'Pet.how_many()', 'Pet.howMany()', 'The village has 4 pets']] }],
    'B3.1.4/c1': [{ with: 'a new pet called Zed', code: { py: 'z = Pet("Zed", "cat")\nz.sleep(4)\nz.sleep(1)', java: 'Pet z = new Pet("Zed", "cat"); z.sleep(4); z.sleep(1);' }, expect: ['Zed slept 4 h. Happiness: 9', 'Zed slept 1 h. Happiness: 10'] }],
    'B3.1.4/c2': [{ with: 'other ages for Kaya and Pandan', swap: [['"Kaya", 2', '"Kaya", 6'], ['"Pandan", 9', '"Pandan", 1']], expect: ['Found Kaya, age 6', 'Oldest: Taro (7)', 'Youngest first: Pandan Mochi Boba Kaya Taro'] }],
    'B3.1.5/c1': [{ with: 'a second account holding $100', before: { py: 'x = BankAccount("Bit", 100)\nx.withdraw(100)', java: 'BankAccount x = new BankAccount("Bit", 100); x.withdraw(100);' }, calls: [['Balance after taking out all 100', 'x.get_balance()', 'x.getBalance()', 0]] },
      { with: 'an account holding $20, asked for $21', before: { py: 'x = BankAccount("Bit", 20)\nx.withdraw(21)', java: 'BankAccount x = new BankAccount("Bit", 20); x.withdraw(21);' }, calls: [['Balance', 'x.get_balance()', 'x.getBalance()', 20]], expect: ['Refused: not enough money'] }],
    'B3.2.1/c1': [{ with: 'a cat called Nori', code: { py: 'n = Cat("Nori")\nn.feed()\nn.speak()\nn.purr()', java: 'Cat n = new Cat("Nori"); n.feed(); n.speak(); n.purr();' }, expect: ['Nori ate. Hunger: 3', 'Nori says MEOW', 'Nori purrs'] }],
    'B3.2.2/c1': [{ with: 'a triangle with base 10 and height 5', code: { py: 'print(f"Area {Triangle(10, 5).area():.2f}")', java: 'System.out.printf("Area %.2f%n", (double) new Triangle(10, 5).area());' }, expect: ['Area 25.00'] }],
    'B3.2.3/c1': [{ with: 'a slime called Blob', code: { py: 's = Slime("Blob")\ns.introduce()\ns.move()', java: 'Slime s = new Slime("Blob"); s.introduce(); s.move();' }, expect: ['I am Blob', 'Blob oozes'] }],
    'B3.2.4/c1': [{ with: 'Dr Ng in place of Ms Lee', swap: [['"Ms Lee"', '"Dr Ng"']], expect: ['Parkside rooms: 101 102 103', 'Teachers: Dr Ng Ms Tan'], tip: 'Parkside should be given the same teacher object as Hillview, not a copy with the name typed in again.' }],
    'B3.2.5/c2': [{ with: 'scores of 100 and 130', py: [['set_score(42)', 'set_score(100)'], ['set_score(150)', 'set_score(130)']], java: [['setScore(42)', 'setScore(100)'], ['setScore(150)', 'setScore(130)']], expect: ['Confetti for 130!'], not: ['Confetti for 100!'], tip: 'The cannon should use the score it is given, and stay quiet unless that is above 100.' }],
    'B4.1.3/c1': [{ with: 'a new list: A, B, C', code: { py: 'l = LinkedList()\nprint("Length of an empty list:", l.length())\nfor x in "ABC":\n    l.append(x)\nprint("Length of A, B, C:", l.length())\nl.insert_after("C", "D")\nl.show()', java: 'LinkedList l = new LinkedList(); System.out.println("Length of an empty list: " + l.length()); l.append("A"); l.append("B"); l.append("C"); System.out.println("Length of A, B, C: " + l.length()); l.insertAfter("C", "D"); l.show();' }, expect: ['Length of an empty list: 0', 'Length of A, B, C: 3', 'A -> B -> C -> D -> null'] }],
    'B4.1.3/c2': [{ with: 'four other photos', code: { py: 'd = DoublyLinkedList()\nfor x in ["One", "Two", "Three", "Four"]:\n    d.append(x)\nd.backward()', java: 'DoublyLinkedList d = new DoublyLinkedList(); d.append("One"); d.append("Two"); d.append("Three"); d.append("Four"); d.backward();' }, expect: ['Four <-> Three <-> Two <-> One'] }],
    'B4.1.3/c3': [{ with: 'two people, then only one', code: { py: 'c = CircularList()\nc.append("Pip")\nc.append("Quin")\nc.take_turns(5)\nc = CircularList()\nc.append("Solo")\nc.take_turns(3)', java: 'CircularList c = new CircularList(); c.append("Pip"); c.append("Quin"); c.takeTurns(5); c = new CircularList(); c.append("Solo"); c.takeTurns(3);' }, expect: ['Pip Quin Pip Quin Pip', 'Solo Solo Solo'] }],
    'B4.1.4/c1': [{ with: 'a tree whose smallest value is at the root', swap: [['4.2, 1.5, 6.0, 0.9, 3.1, 5.5', '1.2, 4.5, 6.0, 1.9, 3.1, 5.5']], expect: ['Smallest: 1.2'], tip: 'Keep going left while there is a left child. If there is none, you are already at the smallest value.' }],
    'B4.1.5/c1': [{ with: 'two stars swapped for others', swap: [['"Polaris"', '"Canopus"'], ['"Rigel"', '"Antares"']], expect: ['Only one: Antares Betelgeuse Canopus Vega'] }],
    'B4.1.6/c1': [{ with: 'a table of 10 buckets', swap: [['SIZE = 8', 'SIZE = 10']], expect: ['Load factor: 0.5'], tip: 'Set SIZE to the size you chose, and divide the entries by SIZE.' }]
  };

  const MARK = '~~bit~~', list = x => x == null ? [] : [].concat(x);
  /* 'tp = 30' also finds 'tp=30'; "Mira Tan" also finds 'Mira Tan' */
  const flex = s => {
    const parts = s.match(/\w+(?:\.\d+)?|[^\w\s]/g).map(p => p === '"' ? '["\']' : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp((/^\w/.test(s) ? '\\b' : '') + parts.join('\\s*') + (/\w$/.test(s) ? '\\b' : ''), 'g');
  };
  /* the program for one test: { src, stdin, entry } or { missing: 'the line that is gone' } */
  function build(t, lang, src, main) {
    const swaps = t[lang] || t.swap || [];
    for (const [find, to] of swaps) {
      const re = list(find).map(flex).find(r => r.test(src));
      if (!re) return { missing: list(find)[0] };
      re.lastIndex = 0; src = src.replace(re, () => to);
    }
    if (!t.calls && !t.code) return { src, stdin: t.stdin };
    const lines = [(t.before || {})[lang], (t.code || {})[lang]].concat(list(t.calls).map(([label, py, java]) => lang === 'py' ? `print(${JSON.stringify(label + ' =')}, ${py})` : `System.out.println(${JSON.stringify(label + ' = ')} + ${java});`)).filter(Boolean);
    if (lang === 'py') return { src: src + `\nprint()\nprint("${MARK}")\n` + lines.join('\n') + '\n', stdin: t.stdin };
    /* Java: a small class of its own runs the program first and then the test. It may call methods that the learner marked private. */
    return { src: src.replace(/\bprivate[ \t]+/g, '') + `\nclass Bit__ { public static void main(String[] a) throws Throwable { ${main}.main(a); System.out.println(); System.out.println("${MARK}"); ${lines.join(' ')} } }\n`, entry: 'Bit__' };
  }
  /* null when the test passes, otherwise { want, got } for the first thing that is wrong (got is '' when there is nothing to compare) */
  function judge(t, out) {
    const own = !!(t.calls || t.code), at = out.lastIndexOf(MARK);
    const lines = (own ? (at < 0 ? '' : out.slice(at + MARK.length)) : out).split('\n').map(x => x.trim()), text = lines.join('\n');
    const there = x => own ? lines.includes(x) : text.includes(x);
    for (const [label, , , value] of list(t.calls)) {
      const want = label + ' = ' + value;
      if (!there(want)) { const near = lines.find(x => x.startsWith(label + ' =')); return { want, got: near || '' }; }
    }
    for (const want of list(t.expect)) if (!there(want)) {
      const key = want.split(/[\d:$]/)[0].trim(), near = key.length > 2 ? lines.filter(x => x.includes(key) && !list(t.expect).includes(x)).pop() : '';
      return { want, got: near || '' };
    }
    for (const x of list(t.not)) if (there(x)) return { want: 'no “' + x + '” this time', got: x };
    return null;
  }
  const api = { tests: T, build, judge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.LabTests = api;
})(typeof window !== 'undefined' ? window : globalThis);
