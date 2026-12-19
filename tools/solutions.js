/* Reference solutions for the code-lab missions, used only by tools/check-labs.js.
   Each entry is a whole program (string) or a list of [find, replace] edits applied to the lab's starter code. */
module.exports = {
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
    java: [['"([{".indexOf(ch) >= 0) stack.push', '"([{<".indexOf(ch) >= 0) stack.push'], ['")]}".indexOf(ch) >= 0) {', '")]}>".indexOf(ch) >= 0) {'], ['"([{".indexOf(open) != ")]}".indexOf(ch)', '"([{<".indexOf(open) != ")]}>".indexOf(ch)'], ['{"(a[b]{c})", "((x)", "{[}]"}', '{"(a[b]{c})", "((x)", "{[}]", "<[a]>", "<(a>)"}']] },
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
    java: [['            passes++;\n', '            passes++;\n            boolean swapped = false;\n'], ['a[i + 1] = t; }\n            }\n', 'a[i + 1] = t; swapped = true; }\n            }\n            if (!swapped) break;\n']] },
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
    java: [['        String bestName = ""; int best = -1;', '        try (FileWriter w = new FileWriter(path, true)) {\n            w.write("Dev,155\\n");\n        }\n        String bestName = ""; int best = -1;']] },
};
