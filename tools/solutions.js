/* Reference solutions for the code-lab missions, used only by tools/check-labs.js.
   Each entry is a whole program (string) or a list of [find, replace] edits applied to the lab's starter code. */
module.exports = {
  'A4.3.2_c1': {
    py: [['# Mission: count the votes', 'votes = {"Chill": 0, "Workout": 0}\nfor s in nearest:\n    votes[s[2]] += 1\nwinner = "Chill" if votes["Chill"] > votes["Workout"] else "Workout"\nprint("K=" + str(k) + " says: " + winner)\n# Mission: count the votes']],
    java: [['        // Mission: count the votes', '        int chill = 0, workout = 0;\n        for (int i = 0; i < k; i++) {\n            if (labels[order[i]].equals("Chill")) chill++; else workout++;\n        }\n        System.out.println("K=" + k + " says: " + (chill > workout ? "Chill" : "Workout"));\n        // Mission: count the votes']] },
  'A4.3.3_c1': {
    py: [['# Mission: add precision', 'precision = tp / (tp + fp)\nrecall = tp / (tp + fn)\nf1 = 2 * precision * recall / (precision + recall)\nprint("Precision:", round(precision, 2))\nprint("Recall:", round(recall, 2))\nprint("F1:", round(f1, 2))\n# Mission: add precision']],
    java: [['        // Mission: add precision', '        double precision = tp / (tp + fp);\n        double recall = tp / (tp + fn);\n        double f1 = 2 * precision * recall / (precision + recall);\n        System.out.println("Precision: " + Math.round(precision * 100) / 100.0);\n        System.out.println("Recall: " + Math.round(recall * 100) / 100.0);\n        System.out.println("F1: " + Math.round(f1 * 100) / 100.0);\n        // Mission: add precision']] },
  'B1.1.2_c1': { py: [['start = 8', 'start = 5'], ['step = 6', 'step = 9']], java: [['start = 8', 'start = 5'], ['step = 6', 'step = 9']] },
  'B1.1.4_c1': { py: [['i % 2 == 0', 'i % 2 == 1']], java: [['i % 2 == 0', 'i % 2 == 1']] },
  'B2.1.1_c1': {
    py: [['# print(bonus)', 'def reset():\n    global high_score\n    high_score = 0\n\nreset()\nprint("After reset:", high_score)\n# print(bonus)']],
    java: [['    public static void main', '    static void reset() { highScore = 0; }\n\n    public static void main'], ['        // System.out.println(bonus);', '        reset();\n        System.out.println("After reset: " + highScore);\n        // System.out.println(bonus);']] },
  'B2.1.2_c1': {
    py: [['# 1. Slice out the surname', 'surname = email[dot + 1:at]\nprint((first[0] + surname).upper())\nprint(email[at + 1:email.find(".", at)])\n# 1. Slice out the surname']],
    java: [['        // 1. Slice out the surname', '        String surname = email.substring(dot + 1, at);\n        System.out.println((first.charAt(0) + surname).toUpperCase());\n        System.out.println(email.substring(at + 1, email.indexOf(".", at)));\n        // 1. Slice out the surname']] },
  'B2.1.2_c2': {
    py: [['# Rule:', 'print(first[:2] + surname[-2:] + "#" + str(len(name)))\n# Rule:']],
    java: [['        // Rule:', '        System.out.println(first.substring(0, 2) + surname.substring(surname.length() - 2) + "#" + name.length());\n        // Rule:']] },
  'B2.1.3_c1': {
    py: [['except ValueError:', 'except ZeroDivisionError:\n    print("You can\'t divide by zero!")\nexcept ValueError:'], ['    print("Oops, that wasn\'t a whole number!")\n', '    print("Oops, that wasn\'t a whole number!")\nfinally:\n    print("Calculator finished.")\n']],
    java: [['        } catch (NumberFormatException e) {', '        } catch (ArithmeticException e) {\n            System.out.println("You can\'t divide by zero!");\n        } catch (NumberFormatException e) {'], ['            System.out.println("Oops, that wasn\'t a whole number!");\n        }', '            System.out.println("Oops, that wasn\'t a whole number!");\n        } finally {\n            System.out.println("Calculator finished.");\n        }']] },
  'B2.1.4_c2': { py: [['s > 50', 's >= 50'], ['passes = 0 + 1', 'passes = passes + 1']], java: [['s > 50', 's >= 50'], ['passes = 0 + 1', 'passes = passes + 1']] },
  'B2.2.1_c1': {
    py: [['# Mission code goes here', 'waitlist.append("Eli")\nwaitlist.remove("Ali")\nprint("Now waiting:", len(waitlist))\nprint("First in line:", waitlist[0])']],
    java: [['        // Mission code goes here', '        waitlist.add("Eli");\n        waitlist.remove("Ali");\n        System.out.println("Now waiting: " + waitlist.size());\n        System.out.println("First in line: " + waitlist.get(0));']] },
  'B2.2.2_c0': {
    py: [['# --- your three changes go here ---', 'club.append("Eli")\nclub.pop(1)\nclub.remove("Dev")']],
    java: [['        // --- your three changes go here ---', '        club.add("Eli");\n        club.remove(1);\n        club.remove("Dev");']] },
  'B2.2.2_c1': {
    py: [['print("Top score:", best)', 'print("Top score:", best)\nfor col in range(3):\n    total = 0\n    for row in range(len(scores)):\n        total += scores[row][col]\n    print("Quiz", col + 1, "average:", round(total / len(scores), 2))']],
    java: [['        System.out.println("Top score: " + best);', '        System.out.println("Top score: " + best);\n        for (int col = 0; col < 3; col++) {\n            int total = 0;\n            for (int row = 0; row < scores.length; row++) total += scores[row][col];\n            System.out.printf("Quiz %d average: %.2f%n", col + 1, total / (double) scores.length);\n        }']] },
  'B2.2.3_c1': {
    py: [['if ch in "([{":', 'if ch in "([{<":'], ['elif ch in ")]}":', 'elif ch in ")]}>":'], ['pairs = {")": "(", "]": "[", "}": "{"}', 'pairs = {")": "(", "]": "[", "}": "{", ">": "<"}'], ['["(a[b]{c})", "((x)", "{[}]"]', '["(a[b]{c})", "((x)", "{[}]", "<[a]>", "<(a>)"]']],
    java: [['"([{".indexOf(ch) >= 0) {', '"([{<".indexOf(ch) >= 0) {'], ['")]}".indexOf(ch) >= 0) {', '")]}>".indexOf(ch) >= 0) {'], ['"([{".indexOf(open) != ")]}".indexOf(ch)', '"([{<".indexOf(open) != ")]}>".indexOf(ch)'], ['{"(a[b]{c})", "((x)", "{[}]"}', '{"(a[b]{c})", "((x)", "{[}]", "<[a]>", "<(a>)"}']] },
  'B2.2.4_c1': {
    py: [['queue = deque()', 'queue = deque()\nfast = deque()'], ['    queue.append(job)                 # enqueue at the back', '    (fast if job.startswith("T:") else queue).append(job)'], ['while queue:', 'while fast or queue:'], ['    job = queue.popleft()             # dequeue from the front', '    job = fast.popleft() if fast else queue.popleft()']],
    java: [['Queue<String> queue = new LinkedList<>();', 'Queue<String> queue = new LinkedList<>();\n        Queue<String> fast = new LinkedList<>();'], ['            queue.add(job);                       // enqueue at the back', '            if (job.startsWith("T:")) fast.add(job); else queue.add(job);'], ['while (!queue.isEmpty()) {', 'while (!fast.isEmpty() || !queue.isEmpty()) {'], ['            String job = queue.poll();            // dequeue from the front', '            String job = !fast.isEmpty() ? fast.poll() : queue.poll();']] },
  'B2.3.1_c1': { py: [['yen = sgd * rate', 'yen = (sgd - 4) * rate']], java: [['yen = sgd * rate', 'yen = (sgd - 4) * rate']] },
  'B2.3.2_c1': {
    py: [['elif student:', 'elif 13 <= age <= 19:\n    price = 9\nelif student:']],
    java: [['} else if (student) {', '} else if (age >= 13 && age <= 19) {\n            price = 9;\n        } else if (student) {']] },
  'B2.3.3_c1': {
    py: [['guess = None', 'guess = None\ncount = 0'], ['    guess = int(input("Guess: "))', '    guess = int(input("Guess: "))\n    count += 1'], ['print("Got it! 🎉")', 'print("Got it! 🎉")\nprint("Guesses:", count)']],
    java: [['System.out.println("Got it!");', 'System.out.println("Got it!");\n        System.out.println("Guesses: " + k);']] },
  'B2.3.3_c2': {
    py: 'for row in range(1, 6):\n    line = ""\n    for col in range(1, 6):\n        line += str(row * col) + " "\n    print(line.strip())',
    java: [['        int row = 1;\n', '        for (int row = 1; row <= 5; row++) {\n'], ['        System.out.println(line.toString().trim());', '        System.out.println(line.toString().trim());\n        }']] },
  'B2.3.4_c1': {
    py: [['def report(name, marks):', 'def letter_grade(score):\n    if score >= 80:\n        return "A"\n    elif score >= 65:\n        return "B"\n    elif score >= 50:\n        return "C"\n    return "F"\n\ndef report(name, marks):'], ['print(f"{name:6} average {avg:5.1f}")', 'print(f"{name:6} average {avg:5.1f} {letter_grade(avg)}")']],
    java: [['    static void report(String name, int[] marks) {', '    static String letterGrade(double score) {\n        if (score >= 80) return "A";\n        if (score >= 65) return "B";\n        if (score >= 50) return "C";\n        return "F";\n    }\n\n    static void report(String name, int[] marks) {'], ['System.out.printf("%-6s average %5.1f%n", name, average(marks));', 'System.out.printf("%-6s average %5.1f %s%n", name, average(marks), letterGrade(average(marks)));']] },
  'B2.4.1_c1': { py: [['for j in range(n):', 'for j in range(i + 1, n):']], java: [['for (int j = 0; j < n; j++)', 'for (int j = i + 1; j < n; j++)']] },
  'B2.4.2_c0': {
    py: [['    # Check each item in turn. Return its index as soon as you find it.', '    for i in range(len(items)):\n        if items[i] == target:\n            return i']],
    java: [['        // Check each item in turn. Return its index as soon as you find it.', '        for (int i = 0; i < items.length; i++) {\n            if (items[i].equals(target)) return i;\n        }']] },
  'B2.4.2_c1': {
    py: [['        mid = (low + high) // 2', '        mid = (low + high) // 2\n        print("Checking", items[mid])']],
    java: [['            int mid = (low + high) / 2;', '            int mid = (low + high) / 2;\n            System.out.println("Checking " + items[mid]);']] },
  'B2.4.3_c1': {
    py: [['        passes = passes + 1\n', '        passes = passes + 1\n        swapped = False\n'], ['                a[i], a[i + 1] = a[i + 1], a[i]\n', '                a[i], a[i + 1] = a[i + 1], a[i]\n                swapped = True\n        if not swapped:\n            break\n']],
    java: [['            passes++;\n', '            passes++;\n            boolean swapped = false;\n'], ['a[i + 1] = t;\n                }\n            }\n', 'a[i + 1] = t;\n                    swapped = true;\n                }\n            }\n            if (!swapped) {\n                break;\n            }\n']] },
  'B2.4.3_c2': {
    py: [['# Count the dry days', 'dry = 0\nwettest = rain[0]\nfor r in rain:\n    if r == 0:\n        dry = dry + 1\n    if r > wettest:\n        wettest = r\nprint("Dry days:", dry)\nprint("Wettest:", wettest)\n# Count the dry days']],
    java: [['        // Count the dry days', '        int dry = 0, wettest = rain[0];\n        for (int r : rain) {\n            if (r == 0) dry++;\n            if (r > wettest) wettest = r;\n        }\n        System.out.println("Dry days: " + dry);\n        System.out.println("Wettest: " + wettest);\n        // Count the dry days']] },
  'B2.4.4_c1': {
    py: [['print(factorial(5))', 'def sum_to(n):\n    if n <= 1:\n        return n\n    return n + sum_to(n - 1)\n\nprint("Sum to 7:", sum_to(7))\nprint(factorial(5))']],
    java: [['    public static void main', '    static int sumTo(int n) {\n        if (n <= 1) return n;\n        return n + sumTo(n - 1);\n    }\n\n    public static void main'], ['        countdown(3);', '        countdown(3);\n        System.out.println("Sum to 7: " + sumTo(7));']] },
  'B2.4.4_c2': { py: [['if a[i] < pivot:', 'if a[i] > pivot:']], java: [['if (a[i] < pivot)', 'if (a[i] > pivot)']] },
  'B2.4.5_c1': {
    py: [['    return s\n\nprint', '    return reverse(s[1:]) + s[0]\n\nprint']],
    java: [['        return s;\n    }', '        return reverse(s.substring(1)) + s.charAt(0);\n    }']] },
  'B2.4.5_c2': {
    py: [['    return 0', '    return fib(n - 1) + fib(n - 2)']],
    java: [['        return 0;', '        return fib(n - 1) + fib(n - 2);']] },
  'B2.5.1_c1': {
    py: [['best_name, best = "", -1', 'with open("scores.txt", "a") as f:\n    f.write("Dev,155\\n")\n\nbest_name, best = "", -1']],
    java: [['        String bestName = "";', '        try (FileWriter w = new FileWriter(path, true)) {\n            w.write("Dev,155\\n");\n        }\n        String bestName = "";']] },
  'B4.1.3_c1': {
    py: [['    def show(self):', '    def length(self):\n        n, cur = 0, self.head\n        while cur:\n            n += 1\n            cur = cur.next\n        return n\n\n    def insert_after(self, target, data):\n        cur = self.head\n        while cur and cur.data != target:\n            cur = cur.next\n        if cur:\n            node = Node(data)\n            node.next = cur.next\n            cur.next = node\n\n    def show(self):'], ['stars.delete("Vega")\nstars.show()', 'stars.delete("Vega")\nstars.show()\nprint("Length:", stars.length())\nstars.insert_after("Sirius", "Deneb")\nstars.show()']],
    java: [['    void show() {', '    int length() { int n = 0; for (Node c = head; c != null; c = c.next) n++; return n; }\n    void insertAfter(String target, String d) {\n        Node cur = head;\n        while (cur != null && !cur.data.equals(target)) cur = cur.next;\n        if (cur != null) { Node n = new Node(d); n.next = cur.next; cur.next = n; }\n    }\n    void show() {'], ['        stars.delete("Vega");\n        stars.show();', '        stars.delete("Vega");\n        stars.show();\n        System.out.println("Length: " + stars.length());\n        stars.insertAfter("Sirius", "Deneb");\n        stars.show();']] },
  'B4.1.3_c2': {
    py: [['    # Write backward(): start at the tail and follow prev', '    def backward(self):\n        parts, cur = [], self.tail\n        while cur:\n            parts.append(cur.data)\n            cur = cur.prev\n        print(" <-> ".join(parts))'], ['photos.forward()', 'photos.forward()\nphotos.backward()']],
    java: [['    // Write backward(): start at the tail and follow prev', '    void backward() {\n        StringBuilder sb = new StringBuilder();\n        for (Node cur = tail; cur != null; cur = cur.prev) sb.append(cur.data).append(cur.prev != null ? " <-> " : "");\n        System.out.println(sb);\n    }'], ['        photos.forward();', '        photos.forward();\n        photos.backward();']] },
  'B4.1.3_c3': {
    py: [['        # The circle is not closed yet: the tail should point back to the head', '        self.tail.next = self.head']],
    java: [['        // The circle is not closed yet: the tail should point back to the head', '        tail.next = head;']] },
  'B4.1.4_c1': {
    py: [['root = None\nfor mag', 'def find_min(root):\n    while root.left:\n        root = root.left\n    return root.v\n\nroot = None\nfor mag'], ['print("Sorted:", in_order(root))', 'print("Sorted:", in_order(root))\nprint("Smallest:", find_min(root))']],
    java: [['    boolean contains(double v) {', '    double findMin() { Node n = root; while (n.left != null) n = n.left; return n.v; }\n    boolean contains(double v) {'], ['        System.out.println("Has 3.1?', '        System.out.println("Smallest: " + t.findMin());\n        System.out.println("Has 3.1?']] },
  'B4.1.5_c1': {
    py: [['print("Is Polaris seen by north?"', 'print("Only one:", " ".join(sorted(north ^ south)))\nprint("Is Polaris seen by north?"']],
    java: [['        System.out.println("Is Polaris seen by north? "', '        Set<String> one = new TreeSet<>(either); one.removeAll(both);\n        System.out.println("Only one: " + String.join(" ", one));\n        System.out.println("Is Polaris seen by north? "']] },
  'B4.1.6_c1': {
    py: [['SIZE = 5', 'SIZE = 8'], ['print("Rigel ->", get("Rigel"))', 'print("Rigel ->", get("Rigel"))\nprint("Load factor:", sum(len(b) for b in table) / SIZE)']],
    java: [['static final int SIZE = 5;', 'static final int SIZE = 8;'], ['        System.out.println("Rigel -> " + t.get("Rigel"));', '        System.out.println("Rigel -> " + t.get("Rigel"));\n        int n = 0; for (List<String[]> b : t.table) n += b.size();\n        System.out.println("Load factor: " + n / (double) HashTable.SIZE);']] },
  'B3.1.3_c1': {
    py: [['a = Pet("Mochi")', '    @staticmethod\n    def how_many():\n        return "The village has " + str(Pet.count) + " pets"\n\na = Pet("Mochi")'], ['print("Pets created:", Pet.count)', 'print("Pets created:", Pet.count)\nprint(Pet.how_many())']],
    java: [['    Pet(String name) {', '    static String howMany() { return "The village has " + count + " pets"; }\n\n    Pet(String name) {'], ['        System.out.println("Pets created: " + Pet.count);', '        System.out.println("Pets created: " + Pet.count);\n        System.out.println(Pet.howMany());']] },
  'B3.1.4_c1': {
    py: [['    def mood(self):', '    def sleep(self, hours):\n        self.happiness += hours\n        print(f"{self.name} slept {hours} h. Happiness: {self.happiness}")\n\n    def mood(self):'], ['boba.play(10)', 'boba.play(10)\nboba.sleep(3)']],
    java: [['    String mood() {', '    void sleep(int hours) {\n        happiness += hours;\n        System.out.println(name + " slept " + hours + " h. Happiness: " + happiness);\n    }\n\n    String mood() {'], ['        boba.play(10);', '        boba.play(10);\n        boba.sleep(3);']] },
  'B3.1.4_c2': {
    py: [['# 1. Search:', 'for p in shelter:\n    if p.name == "Kaya":\n        print("Found " + p.name + ", age " + str(p.age))\noldest = shelter[0]\nfor p in shelter:\n    if p.age > oldest.age:\n        oldest = p\nprint("Oldest: " + oldest.name + " (" + str(oldest.age) + ")")\nfor i in range(len(shelter) - 1):\n    small = i\n    for j in range(i + 1, len(shelter)):\n        if shelter[j].age < shelter[small].age:\n            small = j\n    shelter[i], shelter[small] = shelter[small], shelter[i]\nprint("Youngest first: " + " ".join(p.name for p in shelter))\n# 1. Search:']],
    java: [['        // 1. Search:', '        for (Pet p : shelter) if (p.name.equals("Kaya")) System.out.println("Found " + p.name + ", age " + p.age);\n        Pet oldest = shelter[0];\n        for (Pet p : shelter) if (p.age > oldest.age) oldest = p;\n        System.out.println("Oldest: " + oldest.name + " (" + oldest.age + ")");\n        for (int i = 0; i < shelter.length - 1; i++) {\n            int small = i;\n            for (int j = i + 1; j < shelter.length; j++) if (shelter[j].age < shelter[small].age) small = j;\n            Pet t = shelter[i]; shelter[i] = shelter[small]; shelter[small] = t;\n        }\n        StringBuilder sb = new StringBuilder("Youngest first:");\n        for (Pet p : shelter) sb.append(" ").append(p.name);\n        System.out.println(sb);\n        // 1. Search:']] },
  'B3.1.5_c1': {
    py: [['acc = BankAccount("Mira", 50)', '    def withdraw(self, amount):\n        if amount > self.__balance:\n            print("Refused: not enough money")\n            return\n        self.__balance -= amount\n\nacc = BankAccount("Mira", 50)'], ['acc.deposit(-1000)', 'acc.deposit(-1000)\nacc.withdraw(30)\nacc.withdraw(500)']],
    java: [['    public void deposit(int amount) {', '    public void withdraw(int amount) {\n        if (amount > balance) { System.out.println("Refused: not enough money"); return; }\n        balance -= amount;\n    }\n\n    public void deposit(int amount) {'], ['        acc.deposit(-1000);', '        acc.deposit(-1000);\n        acc.withdraw(30);\n        acc.withdraw(500);']] },
  'B3.2.1_c1': {
    py: [['d = Dragon("Ember", 9)', 'class Cat(Pet):\n    def speak(self):\n        print(self.name, "says MEOW")\n    def purr(self):\n        print(self.name, "purrs")\n\nc = Cat("Miso")\nc.feed()\nc.speak()\nc.purr()\nd = Dragon("Ember", 9)']],
    java: [['\n\npublic class Main', '\nclass Cat extends Pet {\n    Cat(String name) { super(name); }\n    @Override\n    void speak() { System.out.println(name + " says MEOW"); }\n    void purr() { System.out.println(name + " purrs"); }\n}\n\npublic class Main'], ['        d.breatheFire();', '        d.breatheFire();\n        Cat c = new Cat("Miso");\n        c.feed();\n        c.speak();\n        c.purr();']] },
  'B3.2.2_c1': {
    py: [['shapes = [Circle(1), Rectangle(3, 4), Circle(2.5)]', 'class Triangle(Shape):\n    def __init__(self, b, h): self.b, self.h = b, h\n    def area(self): return self.b * self.h / 2\n\nshapes = [Circle(1), Rectangle(3, 4), Circle(2.5), Triangle(4, 3)]']],
    java: [['class Calc {', 'class Triangle extends Shape {\n    double b, h; Triangle(double b, double h) { this.b = b; this.h = h; }\n    double area() { return b * h / 2; }\n}\nclass Calc {'], ['new Circle(2.5) };', 'new Circle(2.5), new Triangle(4, 3) };']] },
  'B3.2.3_c1': {
    py: [['for c in [Knight("Sir Byte"), Wizard("Lumen")]:', 'class Slime(Character):\n    def move(self): print(self.name, "oozes")\n\nfor c in [Knight("Sir Byte"), Wizard("Lumen"), Slime("Gloop")]:']],
    java: [['\n\npublic class Main', '\nclass Slime extends Character {\n    Slime(String n) { super(n); }\n    void move() { System.out.println(name + " oozes"); }\n}\n\npublic class Main'], ['new Wizard("Lumen") };', 'new Wizard("Lumen"), new Slime("Gloop") };']] },
  'B3.2.4_c1': {
    py: [['hill.summary()', 'hill.summary()\npark = School("Parkside", [ms_lee, Teacher("Ms Tan")])\npark.summary()']],
    java: [['        hill.summary();', '        hill.summary();\n        School park = new School("Parkside", Arrays.asList(lee, new Teacher("Ms Tan")));\n        park.summary();']] },
  'B3.2.5_c2': {
    py: [['board.set_score(42)', 'board.subscribe(lambda s: print("Confetti for " + str(s) + "!") if s > 100 else None)\nboard.set_score(42)\nboard.set_score(150)']],
    java: [['        board.setScore(42);', '        board.subscribe(s -> { if (s > 100) System.out.println("Confetti for " + s + "!"); });\n        board.setScore(42);\n        board.setScore(150);']] },
};
