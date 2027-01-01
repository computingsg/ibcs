/* B2 Programming: The Code Studio */
const J = body => `public class Main {\n${body}\n}`;

/* ===================== B2.1 Programming fundamentals ===================== */
CASE('B2.1.1', [
  story(`<p>Mira joins a game jam. Her first job: keep score in a tiny arcade game. She needs boxes to hold things: the player’s name (text), the score (a whole number), the speed (a decimal) and whether the game is over (true or false). Bit calls them <b>variables</b>: “Labelled boxes in memory. And the label on the box says what kind of thing goes inside.”</p>`),
  `<p>A <span class="keyterm">variable</span> is a space in memory that stores data and is referred to by a unique name (its identifier). Its <b>data type</b> decides two things: what the box is allowed to hold, and what you are allowed to do with it. You can divide two numbers; dividing two names makes no sense. Java makes you state the type up front. Python works it out from the value, although you may add a hint such as <code>score: int = 0</code>.</p>`,
  table(['Data type', 'Holds', 'Python', 'Java'], [
    ['Integer', 'Whole numbers', '<code>score = 0</code> (int)', '<code>int score = 0;</code>'],
    ['Real / floating point', 'Decimals', '<code>speed = 2.5</code> (float)', '<code>double speed = 2.5;</code>'],
    ['Boolean', 'True or false', '<code>game_over = False</code>', '<code>boolean gameOver = false;</code>'],
    ['Character', 'A single character', '(a 1-character str)', '<code>char grade = \'A\';</code>'],
    ['String', 'Text', '<code>name = "Mira"</code>', '<code>String name = "Mira";</code>']
  ]),
  clue('Where does a variable live? Scope!', `<p><b>Scope</b> is the part of a program where a variable can be used. A <b>global variable</b> is declared outside any function and can be read anywhere in the program. A <b>local variable</b> is declared inside a function (or block) and exists only while it runs. Prefer locals: they avoid accidental changes from far-away code. Python needs the <code>global</code> keyword to <em>change</em> a global inside a function; Java uses class-level (static) fields for program-wide values.</p>`),
  { w: 'code', id: 'c1', title: 'Scope experiment', q: 'Run it and read the output. <code>bonus</code> lives only inside the function; <code>high_score</code> lives everywhere.',
    expect: 'After reset: 0', goal: 'Write a function <code>reset()</code> that puts the high score back to 0. Call it at the very end, then print <code>After reset: 0</code>.', hint: 'In Python, a function that <em>changes</em> a global must first say <code>global high_score</code>. Leave that out and Python quietly makes a brand-new local variable with the same name, and the real one never moves. In Java, <code>highScore</code> is a static field, so any static method can change it.', learn: 'A function can always read a global, but changing one takes a deliberate step. That friction is on purpose: far-away code changing shared values is where the nastiest bugs hide.',
    py: `high_score = 50          # global\n\ndef play_round(points):\n    global high_score\n    bonus = 10           # local: only exists inside play_round\n    total = points + bonus\n    if total > high_score:\n        high_score = total\n    return total\n\nprint("Round 1:", play_round(30))\nprint("Round 2:", play_round(70))\nprint("High score:", high_score)\n# print(bonus)  # uncomment: NameError, bonus is local!`,
    java: J(`    static int highScore = 50;        // class-level (global-like)\n\n    static int playRound(int points) {\n        int bonus = 10;               // local\n        int total = points + bonus;\n        if (total > highScore) {\n            highScore = total;\n        }\n        return total;\n    }\n\n    public static void main(String[] args) {\n        System.out.println("Round 1: " + playRound(30));\n        System.out.println("Round 2: " + playRound(70));\n        System.out.println("High score: " + highScore);\n        // System.out.println(bonus);  // compile error: bonus is local\n    }`) },
  { w: 'bins', id: 'b1', title: 'Pick the data type', bins: ['Integer', 'Real', 'Boolean', 'String'], items: [['Number of lives left', 0, 'You count lives in whole steps. Nobody has 2.5 lives.'], ['Player’s nickname', 3, 'Text, of any length.'], ['Is the music on?', 2, 'Only two possible answers: true or false.'], ['Average reaction time in seconds', 1, 'An average is rarely a whole number: 0.284 s needs a decimal point.'], ['A phone number like +65 9123 4567', 3, 'The trap! It looks like a number, but it has a plus sign and spaces, and you will never add two phone numbers together.'], ['Level number', 0, 'Whole numbers only.']], why: 'Ask what you will <em>do</em> with the value. If you will never do arithmetic on it, it is probably a string, however many digits it has.' },
  { w: 'trace', id: 't1', title: 'Trace the variables', q: 'Step through and fill the trace table in your head before each step.', lang: 'py',
    code: `x = 4\ny = x * 2\nx = y - 3\ny = y + x\nprint(x, y)`,
    steps: [{ hl: 1, vars: { x: 4 } }, { hl: 2, vars: { x: 4, y: 8 } }, { hl: 3, vars: { x: 5, y: 8 } }, { hl: 4, vars: { x: 5, y: 13 } }, { hl: 5, out: '5 13' }],
    predict: { at: 3, var: 'y', answer: '13', why: 'y was 8 and x is now 5, so y = 8 + 5 = 13. Use the latest value of each variable.' } },
  tok(`<p><b>Think bigger.</b> An online form stores your age. As an integer it records only the year count. As a date of birth it reveals your birthday too. Choosing a data type is also choosing how much to know about a person. Who should get to make that choice?</p>`),
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Why do many programmers avoid global variables? Describe a bug a global could cause in a big team project.' }
]);

CASE('B2.1.2', [
  story(`<p>The school’s email addresses look like <code>mira.tan@student.school.sg</code>. The IT team wants Mira to pull out each student’s first name, check which emails are students vs teachers, and make usernames like <code>MTAN</code>. Bit hands her a pair of scissors: “String slicing!”</p>`),
  terms([['Index', 'Position of a character, starting at 0. In Python, negative indexes count from the end.'], ['Substring', 'A part of a string, e.g. "tan" in "mira.tan".'], ['Length', '<code>len(s)</code> / <code>s.length()</code>'], ['Slice', 'Python <code>s[start:end]</code> (end not included); Java <code>s.substring(start, end)</code>'], ['Search', 'Python <code>s.find("@")</code>, <code>"x" in s</code>; Java <code>s.indexOf("@")</code>, <code>s.contains("x")</code>'], ['Change case / replace', '<code>upper()</code>, <code>lower()</code>, <code>replace()</code>; Java <code>toUpperCase()</code>, <code>replace()</code>'], ['One character', 'Python <code>s[4]</code>; Java <code>s.charAt(4)</code>'], ['Concatenate', 'To join strings end to end. Python <code>a + b</code>; Java <code>a + b</code> or <code>a.concat(b)</code>'], ['Split', 'Chop a string into a list of pieces: <code>s.split(" ")</code> in both languages']]),
  fig(`<svg viewBox="0 0 640 110" role="img" aria-label="Indexes of the string mira.tan">${[...'mira.tan'].map((ch, i) => `<rect x="${40 + i * 70}" y="20" width="64" height="50" rx="10" fill="${i < 4 ? '#FCE1EF' : i === 4 ? '#eee' : '#DDEEFF'}" stroke="#EC4899" stroke-width="2"/><text x="${72 + i * 70}" y="52" text-anchor="middle" font-size="24" font-weight="800" font-family="JetBrains Mono, monospace">${ch}</text><text x="${72 + i * 70}" y="92" text-anchor="middle" font-size="14">${i}</text>`).join('')}</svg>`, 'Each character has an index. s[0:4] gives "mira"; s[5:] gives "tan".'),
  { w: 'code', id: 'c1', title: 'Username maker', q: 'Bit has found the @ and the first dot, and sliced out the first name. Run it to see how far it got. The rest is yours.',
    py: `email = "mira.tan@student.school.sg"

at = email.find("@")       # where is the @ ?
dot = email.find(".")      # where is the first dot?
first = email[0:dot]
print(first)

# 1. Slice out the surname: it sits between the dot and the @
# 2. Build the username: first letter of first + surname, in capitals
# 3. Slice out the role: between the @ and the next dot after it
`,
    java: J(`    public static void main(String[] args) {
        String email = "mira.tan@student.school.sg";
        int at = email.indexOf("@");       // where is the @ ?
        int dot = email.indexOf(".");      // where is the first dot?
        String first = email.substring(0, dot);
        System.out.println(first);

        // 1. Slice out the surname: it sits between the dot and the @
        // 2. Build the username: first letter of first + surname, in capitals
        // 3. Slice out the role: between the @ and the next dot after it
    }`), expect: ['MTAN', 'student'],
    goal: 'Finish the three steps so the program also prints the username <code>MTAN</code> and the role <code>student</code>. No typing the answers in by hand: slice them out of <code>email</code>!', hint: 'The surname starts one place <em>after</em> the dot and stops just before the @: <code>email[dot + 1:at]</code> in Python, <code>email.substring(dot + 1, at)</code> in Java. To find the next dot after the @, give find/indexOf a second argument: where to start looking.', learn: 'Slices include the start position and stop just before the end position. Say it like a train ride: get on at <em>start</em>, get off before <em>end</em>.' },
  { w: 'code', id: 'c2', title: 'Starter-password machine', q: 'New students get a starter password built from their name. Run it to see the pieces Bit has prepared.',
    py: `name = "Mira Tan"

parts = name.split(" ")     # ["Mira", "Tan"]
first = parts[0]
surname = parts[1]
print(first, surname, len(name))

# Rule: first 2 letters of the first name
#     + last 2 letters of the surname
#     + "#" + the length of the whole name
`,
    java: J(`    public static void main(String[] args) {
        String name = "Mira Tan";
        String[] parts = name.split(" ");     // {"Mira", "Tan"}
        String first = parts[0];
        String surname = parts[1];
        System.out.println(first + " " + surname + " " + name.length());

        // Rule: first 2 letters of the first name
        //     + last 2 letters of the surname
        //     + "#" + the length of the whole name
    }`), expect: 'Mian#8',
    goal: 'Build the password from the rule in the comments and print it. For Mira Tan it is <code>Mian#8</code>. Then try your own name!', hint: 'Last two letters: Python lets you count from the end with <code>surname[-2:]</code>. In Java use <code>surname.substring(surname.length() - 2)</code>. To glue a number onto a string in Python, wrap it: <code>str(len(name))</code>.', learn: 'Split, slice, concatenate: three small moves that build almost any text-wrangling program. (And yes, the space counted towards the 8.)' },
  { w: 'fill', id: 'f1', title: 'Slice predictions', q: 'Given <code>s = "COMPUTER"</code>, what do these give? (Python slicing)', blanks: [['s[0:3]', 'COM'], ['s[3:]', 'PUTER'], ['s[-3:]', 'TER'], ['len(s)', '8', 'numeric'], ['s.find("P")', '3', 'numeric'], ['s.replace("COM", "DIS")', 'DISPUTER']], caseSensitive: true, hint: 'Write the indexes 0 to 7 under the letters first.', why: 'Indexes start at 0 and a slice stops just before its end index, so s[0:3] is letters 0, 1 and 2. find returns the index of the first match.' },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Off-by-one errors are common with slicing. Did you make one? What trick will help you remember that the end index is excluded?' }
]);

CASE('B2.1.3', [
  story(`<p>Mira’s calculator app crashes when her little brother types “banana” instead of a number, or divides by zero. “Real users do weird things,” Bit says. “Good programs expect the unexpected and recover gracefully.”</p>`),
  `<p>An <span class="keyterm">exception</span> is an error that occurs while a program is running (a runtime error), such as invalid input, dividing by zero, a missing file or an index out of range. <b>Exception handling</b> catches it so the program can respond instead of crashing.</p>`,
  panels([['⌨️ Unexpected input', '<p>The program expects one thing and the user types another: letters for a number, or an age of 900. Defences: check the type, check the range, and catch what slips through.</p>'], ['📁 Missing resources', '<p>The program reaches for something outside itself, such as a file, a library, a sensor or a network, and it is not there.</p>'], ['🧠 Logic errors', '<p>The code runs happily and gives the wrong answer: a misplaced bracket, a reused variable name, a loop that never ends. No exception is raised, so only careful testing finds these.</p>']]),
  table(['Part', 'Python', 'Java', 'Purpose'], [['Try', '<code>try:</code>', '<code>try { }</code>', 'Code that might fail'], ['Catch', '<code>except ValueError:</code>', '<code>catch (NumberFormatException e) { }</code>', 'What to do if a specific error happens'], ['Finally', '<code>finally:</code>', '<code>finally { }</code>', 'Runs no matter what: closing files, releasing resources'], ['Raise / throw', '<code>raise ValueError("…")</code>', '<code>throw new IllegalArgumentException("…");</code>', 'Signal an error yourself']]),
  { w: 'code', id: 'c1', title: 'Crash-proof calculator', q: 'Mira’s brother has typed 12 and then 0. Run it and watch what happens. Read the last line of the error message: it names the culprit.', stdin: '12\n0', crashOk: true,
    py: `try:
    a = int(input("First number: "))
    b = int(input("Second number: "))
    print("Answer:", a / b)
except ValueError:
    print("Oops, that wasn't a whole number!")
`,
    java: J(`    public static void main(String[] args) {
        String[] inputs = {"12", "0"};      // try "banana" too
        try {
            int a = Integer.parseInt(inputs[0]);
            int b = Integer.parseInt(inputs[1]);
            System.out.println("Answer: " + (a / b));
        } catch (NumberFormatException e) {
            System.out.println("Oops, that wasn't a whole number!");
        }
    }`), expect: ['divide by zero', 'Calculator finished.'],
    goal: 'Catch the crash. When the second number is 0, print a friendly message containing <code>divide by zero</code>. And whatever happens, always end by printing <code>Calculator finished.</code>', hint: 'Add a second handler under the first: <code>except ZeroDivisionError:</code> in Python, <code>catch (ArithmeticException e)</code> in Java. For “whatever happens”, there is a block made for exactly that: <code>finally</code>.', learn: 'One <code>try</code> can have several handlers, one per kind of trouble. <code>finally</code> runs whether things went well or badly, which makes it the place to tidy up: close the file, save the game, say goodbye.' },
  { w: 'bins', id: 'b1', title: 'What went wrong?', q: 'Six incident reports from the game jam. What kind of failure was each?', bins: ['Unexpected input', 'Missing resource', 'Logic error'], items: [
    ['A player types “twelve” where the game wants 12', 0, 'The data is the wrong type. A type check or a try block catches it.'],
    ['The high-score file was deleted', 1, 'The program depends on something outside itself that is gone.'],
    ['The score goes <em>down</em> when you collect a coin', 2, 'Nothing crashes. The code does exactly what was written, and what was written is wrong.'],
    ['A player enters an age of −5', 0, 'Right type, impossible value. A range check stops it.'],
    ['The sound library was never installed on this laptop', 1, 'A library is a resource too.'],
    ['The game loops forever because the counter is never increased', 2, 'An infinite loop is a logic error: the stopping condition can never come true.']],
    why: 'Exception handling protects you from the first two. Logic errors raise no exception at all, which is why the next case is about debugging.' },
  { w: 'match', id: 'm1', title: 'Which exception?', pairs: [['int("abc")', 'ValueError / NumberFormatException'], ['10 / 0', 'ZeroDivisionError / ArithmeticException'], ['Reading item [5] of a 3-item list', 'IndexError / ArrayIndexOutOfBoundsException'], ['open("missing.txt")', 'FileNotFoundError / FileNotFoundException']], why: 'The name of an exception tells you what went wrong. Reading it is the first clue in any debugging case.' },
  tok(`<p><b>Think bigger.</b> “Garbage in, garbage out”: feed a system false information and it will hand false information back, looking just as confident. We make real decisions using what computers tell us. How far does the reliability of that knowledge depend on unglamorous checks like these?</p>`),
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Good error messages are kind and helpful. Rewrite “ERROR 0x80070057” into a message a confused user would appreciate.' }
]);

CASE('B2.1.4', [
  story(`<p>Mira’s average-score program says the class average is 912. Impossible! Time for detective work. Bit lays out the tools: a trace table, print statements, a breakpoint, and a rubber duck. “Yes, a duck. You’ll see.”</p>`),
  { w: 'cards', id: 'c1', title: 'The debugging toolkit', cards: [
    ['📋 Trace tables', 'Step through the code by hand, one row per step, writing down every variable as it changes. If a value in your table differs from what you expected, you have found the scene of the crime.'],
    ['🖨️ Print statements', 'Temporarily print variable values at key points to see what the program is really doing.'],
    ['⏸️ Breakpoints', 'A marker you set on a line in your editor (IDE). The program runs at full speed, then freezes there so you can inspect every variable. Perfect for checking whether a change you just made had the effect you wanted.'],
    ['👣 Step-by-step execution', 'From a breakpoint, move one line at a time. <b>Step over</b> runs a function call in one go; <b>step in</b> follows you inside it. The IDE highlights the current line and shows live values.'],
    ['🦆 Rubber duck debugging', 'Explain your code line by line to a rubber duck (or a friend). Saying it aloud often reveals the bug.'],
    ['🔬 Isolate and test', 'Test small parts separately with known inputs, including edge cases (empty list, 0, negative numbers).']] },
  `<p>Bugs come in three families: <b>syntax errors</b> (break the language rules; the code won’t run), <b>runtime errors</b> (crash while running) and <b>logic errors</b> (runs fine, gives wrong answers: the sneakiest).</p>`,
  { w: 'bug', id: 'g1', title: 'Find the bug', q: 'This should print the average of the scores (expected 72.5). Click the line with the bug.', lang: 'py',
    code: `scores = [70, 85, 60, 75]\ntotal = 0\nfor s in scores:\n    total = total + s\naverage = total / 2\nprint(average)`, line: 4, why: 'It divides by 2 instead of the number of scores. Use <code>total / len(scores)</code>. A logic error: no crash, just a wrong answer.' },
  { w: 'trace', id: 't1', title: 'Fill a trace table', q: 'Mira logs the temperature at six bus stops and counts the “sweaty” ones (above 30 °C). Step through and watch <code>sweaty</code> change only when it should.', lang: 'py',
    code: `temps = [31.5, 29.8, 33.0, 30.0, 28.4, 32.1]\nsweaty = 0\nfor t in temps:\n    if t > 30:\n        sweaty = sweaty + 1\nprint(sweaty)`,
    steps: (() => { const temps = [31.5, 29.8, 33.0, 30.0, 28.4, 32.1]; let sweaty = 0; const st = [{ hl: 1, note: 'Six readings are stored.' }, { hl: 2, vars: { t: '', sweaty: 0 } }]; temps.forEach(t => { st.push({ hl: 3, vars: { t, sweaty } }); if (t > 30) { sweaty++; st.push({ hl: 5, vars: { t, sweaty }, note: t + ' is above 30, so the count goes up.' }); } else st.push({ hl: 4, note: t + ' is not above 30' + (t === 30 ? ' (exactly 30 does not count with &gt;).' : '.') + ' Nothing changes.' }); }); st.push({ hl: 6, out: String(sweaty) }); return st; })(),
    predict: { at: 9, var: 'sweaty', answer: '2', why: '30.0 is not greater than 30, so the count stays at 2. Boundary values like this are where &gt; and &gt;= part company.' } },
  { w: 'code', id: 'c2', title: 'Print-debug it', q: 'This should count how many scores are passes (50 or more). It should say 3. Run it and see what it says instead.',
    goal: 'Make it print <code>Passes: 3</code>. There are <b>two</b> bugs. Before fixing anything, add a print inside the loop that shows <code>s</code> and <code>passes</code> each time round, and let the evidence point at the guilty lines.', hint: 'Bug one: look at what happens when <code>s</code> is exactly 50. Bug two: read <code>passes = 0 + 1</code> aloud. Does it ever use the old value of <code>passes</code>?', learn: 'The prints showed you two different things: a score that should have counted and did not (the &gt; that should be &gt;=), and a counter stuck at 1 (it never added to itself). Remember to delete your debugging prints afterwards!',
    py: `scores = [45, 80, 50, 67, 30]\npasses = 0\nfor s in scores:\n    if s > 50:\n        passes = 0 + 1\nprint("Passes:", passes)`,
    java: J(`    public static void main(String[] args) {\n        int[] scores = {45, 80, 50, 67, 30};\n        int passes = 0;\n        for (int s : scores) {\n            if (s > 50) {\n                passes = 0 + 1;\n            }\n        }\n        System.out.println("Passes: " + passes);\n    }`), expect: 'Passes: 3' },
  { w: 'bins', id: 'b1', title: 'Classify the bug', bins: ['Syntax error', 'Runtime error', 'Logic error'], items: [['Missing colon after if in Python', 0, 'The language’s grammar is broken, so the program cannot even start.'], ['Dividing by a variable that is 0', 1, 'The code is well-formed. It fails only when it runs with that value.'], ['Using &lt; instead of &lt;= so the last item is skipped', 2, 'It runs without complaint and quietly gives the wrong answer.'], ['Misspelling System.out.prinln', 0, 'The compiler does not recognize the name and refuses to build the program.'], ['Reading past the end of an array', 1, 'Fine on paper, then a crash at the moment the bad index is used.'], ['Calculating area as 2 × length × width', 2, 'No crash and no warning. Only checking the result against a known answer reveals it.']], why: 'Syntax errors are caught before the program runs, runtime errors while it runs, and logic errors only by you.' },
  { w: 'match', id: 'm1', title: 'Pick the right tool', q: 'Four programs in trouble. Which technique would you reach for first?', pairs: [
    ['The total comes out wrong and you want to see every variable at every step of a short loop', 'Trace table'],
    ['A whole section seems to be skipped and you want to know whether the program ever gets there', 'Print statement'],
    ['You changed one line deep in a long program and want to freeze it right there', 'Breakpoint'],
    ['A loop runs once too often and you want to watch it go round, one line at a time', 'Step-by-step execution']],
    hint: 'Several tools could help with each. Go for the lightest one that answers the question.', why: 'A print answers “did we get here?”, a trace table suits short code you can hold on paper, a breakpoint jumps you straight to the suspicious spot, and stepping lets you watch a loop turn.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Describe the hardest bug you’ve ever fixed (in any subject). What finally revealed it? Save that strategy as wisdom.' }
]);

/* ===================== B2.2 Data structures ===================== */
CASE('B2.2.1', [
  story(`<p>The cinema has 120 fixed seats, but the online waiting list can grow to any size. Mira realizes she needs two very different kinds of containers: one with a fixed size decided in advance, one that stretches.</p>`),
  `<p>A <span class="keyterm">static data structure</span> has its size fixed before the program runs (at compile time), and that size cannot change while it runs. A <span class="keyterm">dynamic data structure</span> can grow and shrink at runtime: memory is handed over as items arrive and released when they leave. In Java, an array is static and an <code>ArrayList</code> is dynamic. In Python, every list is dynamic; the nearest fixed thing is a <code>tuple</code>, which cannot be changed at all once made.</p>`,
  table(['', '<b>Static</b> data structure', '<b>Dynamic</b> data structure'], [
    ['Size', 'Fixed when created', 'Grows and shrinks while running'],
    ['Memory', 'Allocated once, contiguous; may waste space if not full', 'Allocated as needed; only uses what it needs (plus some overhead)'],
    ['Speed', 'Very fast direct access by index', 'Flexible; adding/removing can cost time (resizing, following links)'],
    ['Examples', 'Java array <code>int[] seats = new int[120];</code>', 'Python list, Java <code>ArrayList</code>, linked lists'],
    ['Use when', 'The number of items is known and stable (days in a week, chessboard)', 'The number of items changes (shopping cart, chat messages)']
  ]),
  { w: 'bins', id: 'b1', title: 'Static or dynamic?', bins: ['Static', 'Dynamic'], items: [['The 7 days of the week', 0, 'Seven, always. Nothing to grow.'], ['Songs in a playlist you keep editing', 1, 'It changes length every time you add or delete a song.'], ['A 9×9 Sudoku grid', 0, 'Exactly 81 cells from start to finish.'], ['Customers joining an online queue', 1, 'Nobody knows in advance how many will turn up.'], ['Monthly rainfall for a year (12 values)', 0, 'Twelve months, known before the program starts.'], ['Search results from a website', 1, 'Could be zero, could be ten thousand.']], why: 'The deciding question: do you know the number of items before the program runs, and will it stay that way?' },
  { w: 'code', id: 'c1', title: 'See the difference', q: 'Run it. The five seats never change in number, while the waiting list stretches each time round the loop.',
    expect: ['Now waiting: 4', 'First in line: Bea'], goal: 'Eli joins the waiting list, and then Ali gets a seat and leaves it. Make those two changes to <code>waitlist</code>, then print <code>Now waiting: 4</code> and <code>First in line: Bea</code> using the list itself.', hint: 'Add with <code>append</code> (Python) or <code>add</code> (Java). Remove by value with <code>remove("Ali")</code> in both. The length is <code>len(waitlist)</code> or <code>waitlist.size()</code>, and the first item is at index 0.', learn: 'One in, one out, and the list simply resized itself. Try doing that with the five fixed seats and you will see why both kinds of structure exist.',
    py: `seats = [None] * 5           # behaves like a fixed-size array\nseats[2] = "Mira"\nprint(seats)\n\nwaitlist = []                 # dynamic list\nfor name in ["Ali", "Bea", "Chen", "Dev"]:\n    waitlist.append(name)\n    print(len(waitlist), waitlist)\n\n# Mission code goes here`,
    java: `import java.util.ArrayList;\n\n` + J(`    public static void main(String[] args) {\n        String[] seats = new String[5];      // static: size 5 forever\n        seats[2] = "Mira";\n        System.out.println(java.util.Arrays.toString(seats));\n\n        ArrayList<String> waitlist = new ArrayList<>();   // dynamic\n        for (String name : new String[]{"Ali", "Bea", "Chen", "Dev"}) {\n            waitlist.add(name);\n            System.out.println(waitlist.size() + " " + waitlist);\n        }\n        // seats[5] = "Zed";   // uncomment: ArrayIndexOutOfBoundsException\n\n        // Mission code goes here\n    }`) },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'Static structures trade flexibility for speed and predictability. Where in your life do you prefer fixed plans, and where do you prefer flexibility?' }
]);

CASE('B2.2.2', [
  story(`<p>Mira’s class tracks quiz scores: a list of scores for one student (1D), and a whole grid of students × quizzes (2D). The teacher wants averages, top scores and who improved. “Time to loop through lists like a pro,” says Bit.</p>`),
  `<p>A <span class="keyterm">list</span> stores many values under one name. Each value has an <b>index</b>, and the first index is <b>0</b>, not 1. Lists that can change size need three everyday moves: <b>add</b>, <b>remove</b> and <b>traverse</b> (visit every item in turn).</p>`,
  table(['Move', 'Python list', 'Java <code>ArrayList</code>'], [
    ['Create', '<code>club = ["Ali", "Bea"]</code>', '<code>ArrayList&lt;String&gt; club = new ArrayList&lt;&gt;();</code>'],
    ['Add to the end', '<code>club.append("Chen")</code>', '<code>club.add("Chen");</code>'],
    ['Remove by index', '<code>club.pop(1)</code>', '<code>club.remove(1);</code>'],
    ['Remove by value', '<code>club.remove("Bea")</code>', '<code>club.remove("Bea");</code>'],
    ['Traverse with an index', '<code>for i in range(len(club)):</code> then <code>club[i]</code>', '<code>for (int i = 0; i &lt; club.size(); i++)</code> then <code>club.get(i)</code>'],
    ['Traverse item by item', '<code>for name in club:</code> or, to get the index too, <code>for i, name in enumerate(club):</code>', '<code>for (String name : club)</code>, which quietly uses an <em>iterator</em>']]),
  bit(`Watch the word <code>remove</code>. In Python it removes by <b>value</b>. In Java, <code>remove(1)</code> removes whatever is at <b>index</b> 1, while <code>remove("Bea")</code> removes by value. Same word, different default. I have been bitten by this.`),
  { w: 'code', id: 'c0', title: 'Sign-up sheet shuffle', q: 'The Robotics Club sign-up sheet. Run it to see the roster printed with its indexes.',
    py: `club = ["Ali", "Bea", "Chen", "Dev"]

# --- your three changes go here ---

for i, name in enumerate(club):
    print(i, name)`,
    java: `import java.util.ArrayList;\n\n` + J(`    public static void main(String[] args) {
        ArrayList<String> club = new ArrayList<>();
        club.add("Ali");
        club.add("Bea");
        club.add("Chen");
        club.add("Dev");

        // --- your three changes go here ---

        for (int i = 0; i < club.size(); i++) {
            System.out.println(i + " " + club.get(i));
        }
    }`), expect: ['0 Ali', '1 Chen', '2 Eli'],
    goal: 'Three things happen before the roster is printed: <b>Eli joins</b>, the person at <b>index 1</b> drops out, and <b>Dev</b> leaves (remove him by name). The final roster should read <code>0 Ali</code>, <code>1 Chen</code>, <code>2 Eli</code>.', hint: 'Order matters! Once the person at index 1 is gone, everyone behind shuffles forward one place. That is exactly why removing Dev <em>by value</em> is safer than guessing his new index.', learn: 'When an item leaves a list, the items after it slide down to close the gap, and their indexes all change. Removing by value does not care where the item has slid to.' },
  fig(`<svg viewBox="0 0 620 200" role="img" aria-label="A 2D array: rows are students, columns are quizzes">${[['Mira', 7, 8, 9], ['Arjun', 6, 9, 7], ['Siti', 9, 9, 10]].map((r, i) => `<text x="70" y="${78 + i * 44}" text-anchor="end" font-weight="800">${r[0]} [${i}]</text>` + r.slice(1).map((v, j) => `<rect x="${90 + j * 90}" y="${50 + i * 44}" width="84" height="40" rx="8" fill="${i === 1 && j === 2 ? '#FCE1EF' : '#fff'}" stroke="#EC4899" stroke-width="2"/><text x="${132 + j * 90}" y="${77 + i * 44}" text-anchor="middle" font-size="18" font-weight="800">${v}</text>`).join('')).join('')}${[0, 1, 2].map(j => `<text x="${132 + j * 90}" y="38" text-anchor="middle" font-size="13">quiz [${j}]</text>`).join('')}<text x="390" y="120" font-size="14">scores[1][2] = 7</text><text x="390" y="140" font-size="13" fill="#7a7697">row 1 (Arjun), column 2 (quiz 3)</text></svg>`, 'A 2D list is a list of lists: scores[row][column].'),
  { w: 'code', id: 'c1', title: 'Class report', q: 'Now the grid. Run the report: the outer loop walks down the rows (students) and the inner loop walks across each row.',
    expect: ['Quiz 1 average: 7.33', 'Quiz 3 average: 8.67'], goal: 'The teacher wants the average for each <b>quiz</b>, not each student. Add a second pair of loops that goes column by column and prints lines like <code>Quiz 1 average: 7.33</code>, rounded to 2 decimal places.', hint: 'Swap the loops round: the <em>outer</em> loop picks a column, the <em>inner</em> loop runs down the rows collecting <code>scores[row][col]</code>. Divide by the number of students.', learn: 'Row-first or column-first: the same grid, read in two directions. Whichever index your outer loop holds still is the thing you are summarizing.',
    py: `names = ["Mira", "Arjun", "Siti"]\nscores = [[7, 8, 9],\n          [6, 9, 7],\n          [9, 9, 10]]\n\nfor row in range(len(scores)):\n    total = 0\n    for col in range(len(scores[row])):\n        total += scores[row][col]\n    print(names[row], "average:", round(total / len(scores[row]), 2))\n\nbest = max(max(r) for r in scores)\nprint("Top score:", best)`,
    java: J(`    public static void main(String[] args) {\n        String[] names = {"Mira", "Arjun", "Siti"};\n        int[][] scores = {{7, 8, 9}, {6, 9, 7}, {9, 9, 10}};\n        int best = 0;\n        for (int row = 0; row < scores.length; row++) {\n            int total = 0;\n            for (int col = 0; col < scores[row].length; col++) {\n                total += scores[row][col];\n                if (scores[row][col] > best) {\n                    best = scores[row][col];\n                }\n            }\n            System.out.printf("%s average: %.2f%n", names[row], total / (double) scores[row].length);\n        }\n        System.out.println("Top score: " + best);\n    }`) },
  { w: 'fill', id: 'f1', title: 'Index detective', q: 'Using the grid above (<code>scores</code>):', blanks: [['scores[0][1]', '8', 'numeric'], ['scores[2][2]', '10', 'numeric'], ['len(scores)', '3', 'numeric'], ['Index pair for Siti’s quiz 1 score (row,col)', ['2,0', '2, 0', '[2][0]']]], hint: 'Row first, then column, and both start counting at 0.', why: 'scores[row][column]: pick the student, then the quiz. len(scores) counts rows, because a 2D list is a list of rows.' },
  { w: 'fill', id: 'f2', title: 'After the dust settles', q: 'Start with <code>q = ["red", "blue", "green", "pink"]</code>. These run one after another. What is in the list at the end? (Python)<br><code>q.append("gold")</code><br><code>q.pop(0)</code><br><code>q.remove("green")</code>', blanks: [['q[0]', 'blue'], ['q[1]', 'pink'], ['len(q)', '3', 'numeric'], ['q[2]', 'gold']], hint: 'Rewrite the whole list after every line.', why: 'After append: red, blue, green, pink, gold. After pop(0): blue, green, pink, gold. After remove("green"): blue, pink, gold.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Where else is data naturally a grid (2D)? Think of at least three examples beyond school marks.' }
]);

CASE('B2.2.3', [
  story(`<p>Mira presses Undo five times in her drawing app, and the last five strokes vanish in reverse order. In the canteen, she takes a tray from the top of the pile. Bit stacks plates on its head: “Last in, first out! A <b>stack</b>.”</p>`),
  `<p>A <span class="keyterm">stack</span> is a LIFO (last in, first out) data structure: items are added and removed only at the <b>top</b>.</p>`,
  terms([['push(x)', 'Add x to the top.'], ['pop()', 'Remove and return the top item.'], ['peek() / top()', 'Look at the top item without removing it.'], ['isEmpty()', 'True if the stack has no items.'], ['Stack overflow / underflow', 'Pushing onto a full stack / popping from an empty one.']]),
  bit(`Push, pop and peek only ever touch the top, so they take the same tiny time whether the stack holds three plates or three million. In the language of Big O, which you will meet in B2.4.1, that is O(1). Reaching the <em>bottom</em> plate is another story: everything above has to come off first.`),
  { w: 'stackq', id: 's1', title: 'Plate stack', type: 'stack', q: 'Push and pop plates. Try to pop from an empty stack. What happens?' },
  { w: 'match', id: 'm1', title: 'Stacks in real life', pairs: [['Undo in an editor', 'Most recent action undone first'], ['Browser back button', 'Most recently visited page first'], ['Function calls (call stack)', 'The last function called returns first'], ['Checking brackets ( [ { } ] ) match', 'Each closing bracket matches the most recent opener'], ['Reversing a word', 'Letters pushed one by one pop out back to front']], why: 'In every case the thing you need next is the thing you dealt with most recently. That is the signature of a stack.' },
  { w: 'fill', id: 'f1', title: 'Be the stack', q: 'Work these out on paper, drawing the stack as a tower.', blanks: [['Push M, I, R, A. Then pop four times. What word comes out?', 'ARIM'], ['Push 3, push 8, pop, push 5. What does peek show?', '5', 'numeric'], ['…and how many items are on that stack now?', '2', 'numeric']], hint: 'The last thing pushed is always the first thing popped.', why: 'A was pushed last so it leaves first: ARIM. In the second puzzle the 8 comes straight off again, leaving 3 with 5 on top.' },
  { w: 'code', id: 'c1', title: 'Bracket checker', q: 'Code editors use a stack to spot unclosed brackets. Each opener is pushed; each closer must match the opener popped off the top. Run it on three test strings.',
    expect: ['<[a]> ok', '<(a>) broken'], goal: 'This checker has never heard of angle brackets. Teach it about <code>&lt;</code> and <code>&gt;</code>, then add two new test strings so that it prints <code>&lt;[a]&gt; ok</code> and <code>&lt;(a&gt;) broken</code>.', hint: 'Three places know which brackets exist: the openers, the closers, and the matching between them. All three need the new pair. Then add the two strings to the test list.', learn: '<code>&lt;(a&gt;)</code> has the right number of each bracket and is still broken, because the <code>&gt;</code> arrives while <code>(</code> is on top of the stack. Counting is not enough; order matters, and a stack remembers order.',
    py: `def balanced(text):\n    stack = []\n    pairs = {")": "(", "]": "[", "}": "{"}\n    for ch in text:\n        if ch in "([{":\n            stack.append(ch)          # push\n        elif ch in ")]}":\n            if not stack or stack.pop() != pairs[ch]:   # pop\n                return False\n    return len(stack) == 0\n\nfor t in ["(a[b]{c})", "((x)", "{[}]"]:\n    print(t, "ok" if balanced(t) else "broken")`,
    java: `import java.util.ArrayDeque;\n\n` + J(`    static boolean balanced(String text) {\n        ArrayDeque<Character> stack = new ArrayDeque<>();\n        for (char ch : text.toCharArray()) {\n            if ("([{".indexOf(ch) >= 0) {\n                stack.push(ch);\n            }\n            else if (")]}".indexOf(ch) >= 0) {\n                if (stack.isEmpty()) {\n                    return false;\n                }\n                char open = stack.pop();\n                if ("([{".indexOf(open) != ")]}".indexOf(ch)) {\n                    return false;\n                }\n            }\n        }\n        return stack.isEmpty();\n    }\n\n    public static void main(String[] args) {\n        for (String t : new String[]{"(a[b]{c})", "((x)", "{[}]"}) {\n            System.out.println(t + " " + (balanced(t) ? "ok" : "broken"));\n        }\n    }`) },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'Explain in your own words why a stack is perfect for “undo”, but would be terrible for a queue at a ticket counter.' }
]);

CASE('B2.2.4', [
  story(`<p>The printer in the library receives jobs from 30 students. The fair way? First come, first served. Bit organizes a line of print jobs: “Join at the back, leave from the front. A <b>queue</b>.”</p>`),
  `<p>A <span class="keyterm">queue</span> is a FIFO (first in, first out) data structure: items join at the <b>rear (tail)</b> and leave from the <b>front (head)</b>.</p>`,
  terms([['enqueue(x)', 'Add x to the rear.'], ['dequeue()', 'Remove and return the front item.'], ['front() / peek()', 'Look at the front item.'], ['isEmpty()', 'True if the queue has no items.']]),
  world(`<p><b>Queues you met today.</b> Your music app lines up the next songs in a queue. A shared printer holds jobs in one. And every router between you and this page kept your data packets in a queue until it had a moment to send them on.</p>`),
  { w: 'stackq', id: 's1', title: 'Print queue', type: 'queue', items: ['📄', '📝', '📊', '🖼️', '📑', '🗒️'], q: 'Enqueue and dequeue print jobs. Which job comes out first?' },
  { w: 'bins', id: 'b1', title: 'Stack or queue?', bins: ['Stack (LIFO)', 'Queue (FIFO)'], items: [['Keyboard buffer: letters typed appear in order', 1, 'The first key you pressed must show up first, or your words would be scrambled.'], ['Undo history', 0, 'You undo the newest action first.'], ['Callers waiting for a hotline', 1, 'Whoever has waited longest is answered next.'], ['Reversing a word letter by letter', 0, 'Last letter in is first letter out, which flips the order.'], ['Planes waiting for permission to land, in arrival order', 1, 'Serving the newest arrival first would leave the earliest plane circling forever.'], ['Back button in a browser', 0, 'It returns to the page you visited most recently.']], why: 'Ask “who goes next?” If it is the newest, you want a stack. If it is whoever has waited longest, you want a queue.' },
  { w: 'code', id: 'c1', title: 'Simulate the print queue', q: 'Four print jobs arrive at the library printer. Run it: first in, first out.',
    py: `from collections import deque

queue = deque()
for job in ["Mira-essay", "Ali-poster", "T:worksheet", "Bea-notes"]:
    queue.append(job)                 # enqueue at the back
    print("Queued:", job)

n = 1
while queue:
    job = queue.popleft()             # dequeue from the front
    print(str(n) + ". Printing", job)
    n = n + 1`,
    java: `import java.util.LinkedList;\nimport java.util.Queue;\n\n` + J(`    public static void main(String[] args) {
        Queue<String> queue = new LinkedList<>();
        for (String job : new String[]{"Mira-essay", "Ali-poster", "T:worksheet", "Bea-notes"}) {
            queue.add(job);                       // enqueue at the back
            System.out.println("Queued: " + job);
        }
        int n = 1;
        while (!queue.isEmpty()) {
            String job = queue.poll();            // dequeue from the front
            System.out.println(n + ". Printing " + job);
            n = n + 1;
        }
    }`), expect: ['1. Printing T:worksheet', '2. Printing Mira-essay', '4. Printing Bea-notes'],
    goal: 'A teacher needs a worksheet before the bell. Add a priority rule: jobs whose name starts with <code>T:</code> are printed before any student job, and everything else stays in arrival order. The printout should start <code>1. Printing T:worksheet</code>, then <code>2. Printing Mira-essay</code>.', hint: 'Use <b>two</b> queues: one for teachers and one for everybody else. When queueing, pick the queue with <code>job.startswith("T:")</code> (Python) or <code>job.startsWith("T:")</code> (Java). When printing, empty the teachers’ queue first.', learn: 'You built a priority queue out of two plain ones. Each queue is still strictly first in, first out; the priority comes from which queue you serve first. Hospitals triage patients the same way.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Queues feel fair. When might strict first-come-first-served be <em>unfair</em>, and how would you design around it?' }
]);

/* ===================== B2.3 Programming constructs ===================== */
CASE('B2.3.1', [
  story(`<p>Mira writes a program to convert her pocket money into yen for a trip. It prints a nonsense answer, because she calculated before reading the input. “Order matters,” says Bit. “Computers follow your steps exactly, one after another.”</p>`),
  `<p><span class="keyterm">Sequence</span> means instructions run one after another, in the order written. Getting the order right is the first step to a correct program.</p>`,
  { w: 'order', id: 'o1', title: 'Fix the sequence', q: 'Put these lines in a working order for a currency converter.', items: ['rate = 112.5   # yen per SGD', 'sgd = float(input("SGD amount? "))', 'yen = sgd * rate', 'print(f"{sgd} SGD = {yen:.0f} yen")'], why: 'Order matters because a value has to exist before you can use it: set the rate, get the amount, calculate, then print.' },
  { w: 'code', id: 'c1', title: 'Pocket money converter', q: 'Four lines, in the right order this time. Run it: $50 becomes 5625 yen.', stdin: '50',
    expect: '5175 yen', goal: 'The money changer takes a <b>$4 fee</b> out of your dollars <em>before</em> converting. Add that step so $50 gives <code>5175 yen</code>.', hint: 'Where the subtraction happens matters. Taking 4 off the dollars is not the same as taking 4 off the yen. Check: (50 − 4) × 112.5.', learn: 'Same four ingredients plus one, and the answer depends entirely on where the new step goes. That is sequence: the computer does exactly what you wrote, in exactly the order you wrote it.',
    py: `rate = 112.5\nsgd = float(input("SGD amount? "))\nyen = sgd * rate\nprint(f"{sgd} SGD = {yen:.0f} yen")`,
    java: J(`    public static void main(String[] args) {\n        double rate = 112.5;\n        double sgd = 50;            // change me\n        double yen = sgd * rate;\n        System.out.printf("%.1f SGD = %.0f yen%n", sgd, yen);\n    }`) },
  { w: 'quiz', id: 'q1', title: 'Swap puzzle', q: 'You want to swap the values of a and b. Which sequence works?', options: ['temp = a; a = b; b = temp', 'a = b; b = a', 'b = a; a = b', 'temp = a; b = temp; a = b'], answer: 0, hints: [null, 'After <code>a = b</code>, the old value of a is gone for good. Both end up holding b’s value.', 'After <code>b = a</code>, the old value of b has been overwritten. Both end up holding a’s value.', 'So close! But <code>b = temp</code> overwrites b before a has had a chance to copy it.'], why: 'You need a temporary variable to hold a’s original value; otherwise it is overwritten. (Python can also do a, b = b, a.)' },
  panels([['♾️ Infinite loop', '<p>A loop whose stopping condition can never come true, often because the line that should change the counter is missing or in the wrong place. The program is busy forever and gets nowhere.</p>'], ['🔒 Deadlock', '<p>Two processes each hold something the other needs, and each waits for the other to let go first. Nobody moves. Ever.</p>'], ['🚫 Bad input used too early', '<p>The program uses a value before checking it makes sense. Check first, calculate second.</p>']]),
  { w: 'quiz', id: 'q2', title: 'Stuck in the art room', q: 'Ali has the only glue stick and will not put it down until he gets the scissors. Bea has the only scissors and will not put them down until she gets the glue. Ten minutes later, neither poster has progressed. What would a computer scientist call this?', options: ['A deadlock', 'An infinite loop', 'An incorrect input', 'A syntax error'], answer: 0, hints: [null, 'Nothing is repeating here. In fact nothing is happening at all, and that is the problem.', 'No bad data was entered. Both are simply waiting.', 'No language rule was broken. Both are following sensible rules that happen to clash.'], why: 'Each holds one resource and waits for the other. Programs do this too, for example two apps that each lock one file and wait for the other’s. The cure is usually an agreed order: everyone picks up the glue first.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Think of a recipe or routine where doing steps in the wrong order ruins the result. How is that like a program?' }
]);

CASE('B2.3.2', [
  story(`<p>The cinema charges differently: under 12 pays $8, students $10, seniors (65+) $7, everyone else $14, and Tuesdays are half price. Mira needs her program to <b>make decisions</b>.</p>`),
  `<p><span class="keyterm">Selection</span> chooses which code runs based on a condition: <code>if</code>, <code>else if</code> (<code>elif</code>), <code>else</code>, and in Java also <code>switch</code> (Python 3.10+: <code>match</code>). Conditions use comparison (<code>== != &lt; &gt; &lt;= &gt;=</code>) and Boolean operators (<code>and/&amp;&amp;</code>, <code>or/||</code>, <code>not/!</code>).</p>`,
  bit(`A Java trap that catches everyone once: compare strings with <code>day.equals("Tue")</code>, not <code>day == "Tue"</code>. The <code>==</code> asks “are these the very same object?”, which is rarely what you mean. Python’s <code>==</code> compares the text, as you would hope.`),
  { w: 'code', id: 'c1', title: 'Ticket pricer', q: 'Run it for a 15-year-old student on a Tuesday. (In Python the INPUT box holds the age, then y or n for student, then the day.)', stdin: '15\ny\nTue',
    expect: 'Ticket price: $4.5', goal: 'The cinema adds a <b>teen price</b>: anyone aged 13 to 19 pays $9, whether or not they are a student. Add that rule so our 15-year-old pays <code>$4.5</code> on a Tuesday.', hint: 'Only the <em>first</em> true branch runs. If the teen check sits below the student check, a teenage student never reaches it. In Python you can write <code>13 &lt;= age &lt;= 19</code>; in Java, <code>age &gt;= 13 &amp;&amp; age &lt;= 19</code>.', learn: 'In an if / else-if chain the branches are tried from the top and the first match wins, so their order is part of the logic. Put the most specific rules first.',
    py: `age = int(input("Age? "))\nstudent = input("Student (y/n)? ") == "y"\nday = input("Day? ")\n\nif age < 12:\n    price = 8\nelif age >= 65:\n    price = 7\nelif student:\n    price = 10\nelse:\n    price = 14\n\nif day == "Tue":\n    price = price / 2\nprint("Ticket price: $" + str(price))`,
    java: J(`    public static void main(String[] args) {\n        int age = 15;\n        boolean student = true;\n        String day = "Tue";\n        double price;\n        if (age < 12) {\n            price = 8;\n        } else if (age >= 65) {\n            price = 7;\n        } else if (student) {\n            price = 10;\n        } else {\n            price = 14;\n        }\n        if (day.equals("Tue")) {\n            price = price / 2;\n        }\n        System.out.println("Ticket price: $" + price);\n    }`) },
  { w: 'fill', id: 'f1', title: 'Predict the price', q: 'Using the program above:', blanks: [['age 30, not a student, Fri', '14', 'numeric'], ['age 8, not a student, Tue', '4', 'numeric'], ['age 70, student, Mon', '7', 'numeric']], why: 'The first true branch wins. A 70-year-old student gets the senior price because <code>age >= 65</code> is checked before <code>student</code>: the order of conditions matters!' },
  { w: 'quiz', id: 'q1', title: 'Boolean logic', q: 'Which condition is true only for teenagers (13 to 19 inclusive)?', options: ['age >= 13 and age <= 19', 'age >= 13 or age <= 19', 'age > 13 and age < 19', 'not (age < 13)'], answer: 0, hints: [null, 'With <b>or</b>, only one side has to be true. A 50-year-old is “13 or over”, so this is true for almost everybody.', 'Nearly, but &gt; and &lt; leave out 13 and 19 themselves.', 'This is true for every age from 13 upwards, including 80.'], why: 'Both conditions must hold, and the boundaries 13 and 19 must be included.' },
  tok(`<p><b>Think bigger.</b> In 2018 a large technology company scrapped a tool that ranked job applicants. It had learned from ten years of past hiring, most of it men, and had quietly taught itself to mark women down. No line of code said “prefer men”. Every <code>if</code> you write, and every example a system learns from, carries somebody’s assumptions. Can a decision-making program ever be free of its makers’ blind spots?</p>`),
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Pricing rules can be unfair to some groups. If you were the cinema, which rule would you add or remove, and why?' }
]);

CASE('B2.3.3', [
  story(`<p>Mira wants to print a multiplication table, count down to New Year, and keep asking for a password until it’s right. Writing the same line 100 times? No way. “Loops!” cheers Bit, spinning in circles.</p>`),
  table(['Loop', 'Use when', 'Python', 'Java'], [
    ['<b>Count-controlled</b> (for)', 'You know how many times', '<code>for i in range(1, 11):</code>', '<code>for (int i = 1; i &lt;= 10; i++)</code>'],
    ['<b>Condition-controlled, pre-test</b> (while)', 'Repeat while a condition is true (may run 0 times)', '<code>while guess != secret:</code>', '<code>while (guess != secret) { }</code>'],
    ['<b>Post-test</b> (do…while)', 'Run at least once, then check', '(use <code>while True</code> + <code>break</code>)', '<code>do { } while (cond);</code>'],
    ['<b>For-each</b>', 'Visit every item of a collection', '<code>for name in names:</code>', '<code>for (String n : names)</code>'],
    ['<b>Nested loops</b>', 'A loop inside a loop: grids, tables', 'two indented <code>for</code>s', 'two <code>for</code>s']
  ]),
  { w: 'code', id: 'c1', title: 'Guess the number', q: 'A while loop keeps going for as long as it takes: nobody knows in advance how many guesses a player needs. Run it with the four guesses provided.', stdin: '50\n25\n37\n42',
    expect: 'Guesses: 4', goal: 'Keep score: count how many guesses it took and print <code>Guesses: 4</code> at the end.', hint: 'You need a counter that starts at 0 before the loop and goes up by one each time round. (Java detectives: something in the program is already counting…)', learn: 'A counter is three small moves: start it before the loop, bump it inside the loop, use it after the loop. You will write this pattern hundreds of times.',
    py: `secret = 42\nguess = None\nwhile guess != secret:\n    guess = int(input("Guess: "))\n    if guess < secret:\n        print(guess, "is too low")\n    elif guess > secret:\n        print(guess, "is too high")\nprint("Got it! 🎉")`,
    java: J(`    public static void main(String[] args) {\n        int secret = 42;\n        int[] guesses = {50, 25, 37, 42};\n        int k = 0;\n        int guess;\n        do {\n            guess = guesses[k++];\n            if (guess < secret) {\n                System.out.println(guess + " is too low");\n            } else if (guess > secret) {\n                System.out.println(guess + " is too high");\n            }\n        } while (guess != secret);\n        System.out.println("Got it!");\n    }`) },
  { w: 'code', id: 'c2', title: 'Challenge: times-table grid', q: 'This prints one row of a times table. Run it.',
    py: `row = 1
line = ""
for col in range(1, 6):
    line += str(row * col) + " "
print(line.strip())`,
    java: J(`    public static void main(String[] args) {
        int row = 1;
        StringBuilder line = new StringBuilder();
        for (int col = 1; col <= 5; col++) {
            line.append(row * col).append(" ");
        }
        System.out.println(line.toString().trim());
    }`), expect: ['2 4 6 8 10', '5 10 15 20 25'],
    goal: 'Turn one row into a whole 5 × 5 grid. Put the row-printing code <em>inside</em> another loop that makes <code>row</code> go from 1 to 5. The last line should be <code>5 10 15 20 25</code>.', hint: 'Replace <code>row = 1</code> with a loop over row, and indent everything else inside it. <code>line</code> must be emptied at the start of each new row, or the rows pile up on one line.', learn: 'A loop inside a loop: for <em>each</em> row, the inner loop runs through <em>every</em> column. 5 × 5 = 25 multiplications from six lines of code.' },
  { w: 'fill', id: 'f1', title: 'How many times?', q: 'How many times does each loop body run?', blanks: [['for i in range(3, 10):', '7', 'numeric'], ['for (int i = 0; i < 20; i += 5)', '4', 'numeric'], ['x = 1; while x < 100: x = x * 2', '7', 'numeric']], hint: 'Write out the values the loop variable takes, one by one.', why: 'range(3,10) gives 3..9 (7 values); i = 0, 5, 10, 15 (4); x = 1→2→4→8→16→32→64→128: 7 doublings.' },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Have you created an infinite loop yet? (Every programmer has!) What causes them, and how do you escape?' }
]);

CASE('B2.3.4', [
  story(`<p>Mira’s game code is now 400 lines in one giant block. Changing the scoring rule means hunting through everything. Bit packs the code into labelled boxes: <code>draw_board()</code>, <code>check_winner()</code>, <code>update_score()</code>. “Name it once, use it everywhere.”</p>`),
  `<p>A <span class="keyterm">function</span> (method, procedure, subroutine) is a named, reusable block of code that performs a task. It can take <b>parameters</b> (inputs) and <b>return</b> a value. <b>Modularization</b> splits a program into such independent, well-defined pieces.</p>`,
  panels([['✅ Benefits of modular code', '<ul><li><b>Reuse:</b> write once, call many times</li><li><b>Readability:</b> meaningful names explain what code does</li><li><b>Easier testing and debugging:</b> test each function separately</li><li><b>Teamwork:</b> different people build different modules</li><li><b>Maintenance:</b> change one function, everything using it updates</li></ul>'], ['🔤 Vocabulary', '<ul><li><b>Parameter:</b> variable in the definition, e.g. <code>def area(w, h)</code></li><li><b>Argument:</b> actual value passed, e.g. <code>area(3, 4)</code></li><li><b>Return value:</b> result sent back to the caller</li><li><b>Procedure / void method:</b> does something but returns nothing</li></ul>']]),
  { w: 'code', id: 'c1', title: 'Grade calculator, modular', q: 'Two small functions, each with one job: <code>average</code> works a number out and hands it back; <code>report</code> prints a line. Run it.',
    expect: ['85.0 A', '62.0 C', '91.3 A'], goal: 'Write a third function, <code>letter_grade(score)</code> (Java: <code>letterGrade</code>), that <b>returns</b> "A" for 80 and above, "B" for 65 and above, "C" for 50 and above, and "F" otherwise. Call it from <code>report</code> so each line ends with the grade, like <code>85.0 A</code>.', hint: 'Your function should <code>return</code> the letter, not print it. Then <code>report</code> can drop the result into its own line. Add one more slot to the print: <code>{letter_grade(avg)}</code> in Python, an extra <code>%s</code> in Java.', learn: 'You changed <code>report</code> in one place and all three students’ lines updated. Now imagine the grade boundaries change next year: one function to edit, nothing else to hunt down.',
    py: `def average(marks):\n    return sum(marks) / len(marks)\n\ndef report(name, marks):\n    avg = average(marks)\n    print(f"{name:6} average {avg:5.1f}")\n\nclass_marks = {"Mira": [78, 92, 85], "Arjun": [55, 61, 70], "Siti": [88, 95, 91]}\nfor name, marks in class_marks.items():\n    report(name, marks)`,
    java: J(`    static double average(int[] marks) {\n        int sum = 0;\n        for (int m : marks) {\n            sum += m;\n        }\n        return sum / (double) marks.length;\n    }\n\n    static void report(String name, int[] marks) {\n        System.out.printf("%-6s average %5.1f%n", name, average(marks));\n    }\n\n    public static void main(String[] args) {\n        report("Mira", new int[]{78, 92, 85});\n        report("Arjun", new int[]{55, 61, 70});\n        report("Siti", new int[]{88, 95, 91});\n    }`) },
  { w: 'match', id: 'm1', title: 'Function vocabulary', pairs: [['In def area(width, height): width and height', 'Parameters'], ['In area(3, 4): 3 and 4', 'Arguments'], ['return width * height', 'Return value'], ['A method declared void', 'Procedure (returns nothing)']], hint: 'Parameters are the empty slots in the definition. Arguments are what you drop into the slots when you call.', why: 'The definition lists parameters (what the function expects). The call supplies arguments (the actual values). A function that hands nothing back is a procedure.' },
  clue('📦 Libraries: borrowing other people’s functions', `<p>A <b>library</b> is a collection of functions somebody else has already written and tested. You <code>import</code> it, then call what you need without knowing how it works inside. Handy ones: <code>random</code> (dice, shuffles), <code>math</code> (square roots, π) and <code>datetime</code> in Python; <code>Random</code>, <code>Math</code> and <code>Scanner</code> (keyboard and file input) in Java.</p><p>One warning from Bit: never name your own file <code>random.py</code>. Python will import <em>your</em> file instead of the library and nothing will work.</p>`),
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Good function names tell a story. Rename these: <code>f1()</code>, <code>doIt()</code>, <code>x()</code> for a quiz app. Why do names matter?' }
]);

/* ===================== B2.4 Programming algorithms ===================== */
CASE('B2.4.1', [
  story(`<p>Mira’s photo-sorting script takes 1 second for 100 photos. Will it take 10 seconds for 1,000? Or 100 seconds? Or a whole day? Bit unrolls a chart: “Big O tells you how an algorithm <em>scales</em>, before you wait a day to find out.”</p>`),
  `<p><span class="keyterm">Big O notation</span> describes how an algorithm’s running time (or memory use) grows as the input size n grows, usually in the worst case. Constants and smaller terms are dropped: 3n² + 5n + 2 is O(n²).</p>`,
  table(['Big O', 'Name', 'Example', 'n = 1,000 → steps (roughly)'], [['O(1)', 'Constant', 'Access list[5]; push onto a stack', '1'], ['O(log n)', 'Logarithmic', 'Binary search', '10'], ['O(n)', 'Linear', 'Linear search; summing a list', '1,000'], ['O(n log n)', 'Linearithmic', 'Merge sort', '10,000'], ['O(n²)', 'Quadratic', 'Bubble sort; nested loops over the same list', '1,000,000'], ['O(n³)', 'Cubic', 'Three loops nested inside each other', '1,000,000,000'], ['O(2ⁿ)', 'Exponential', 'Trying every subset; naive recursive Fibonacci', 'more than atoms in the universe'], ['O(n!)', 'Factorial', 'Trying every possible ordering, such as every route through n cities', 'do not even ask']]),
  clue('🧮 How to work out a Big O', `<ol><li><b>Count the basic operations</b> that happen each time the main work is done (comparisons, additions, assignments).</li><li><b>Ignore the one-offs</b>: setting up a variable or printing the answer happens once, however big the input.</li><li><b>Grow the input and watch.</b> If the count does not change, it is O(1). If doubling the input doubles the count, it is O(n). If doubling the input makes four times the work, it is O(n²).</li></ol>`),
  { w: 'fill', id: 'f1', title: 'Count, then scale', q: 'A loop runs once for each of n photos and does <b>3</b> operations every time round.', blanks: [['Operations when n = 10', '30', 'numeric'], ['Operations when n = 1,000', ['3000', '3,000'], 'numeric'], ['Doubling n multiplies the work by', '2', 'numeric'], ['Now a loop inside a loop, each running n times, 1 operation inside. Operations when n = 10', '100', 'numeric'], ['…and when n = 20', '400', 'numeric'], ['So doubling n multiplies that work by', '4', 'numeric']], hint: 'For the single loop multiply by 3. For the nested loops multiply n by n.', why: '3n grows in step with n, so it is O(n): the 3 is a constant and Big O drops it. n × n quadruples when n doubles, which is the fingerprint of O(n²).' },
  { w: 'bigo', id: 's1', title: 'Growth race', q: 'Drag the input size and watch the curves race. Set n to 16: how many times more steps does n² take than n log₂ n? Predict whether that number doubles at n = 32, then check.', check: '<p>At n = 16 it is 256 ÷ 64 = <b>4 times</b>. At n = 32 it is 1,024 ÷ 160 = <b>6.4 times</b>. The gap keeps growing, but it does not double, because log₂ n grows too (from 4 to 5).</p><p>These are the exact curves drawn here. Big O on its own only tells you the shape of the growth, not the exact number of steps.</p>' },
  { w: 'bins', id: 'b1', title: 'Name that complexity', bins: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], items: [['Find the largest number in an unsorted list', 2, 'You must look at every item once, because the largest could be hiding anywhere.'], ['Look up the first item in an array', 0, 'One step, whether the array holds ten items or ten million.'], ['Compare every pair of students to find twins', 3, 'For 10 students that is 9 + 8 + … + 1 = 45 pairs, and the total grows like n².'], ['Guess a number 1–n by halving the range each time', 1, 'Each guess throws away half of what is left.'], ['Print every item in a list', 2, 'One print per item.'], ['Bubble sort, worst case', 3, 'A pass over the list, repeated about n times.']], why: 'Count how often the inner work runs in total. A fixed number of steps: O(1). One step per item: O(n). Every item with every other item: O(n²). Halving each time: O(log n). Nested loops alone prove nothing: three checks for each student is a loop inside a loop, yet only 3n checks, so O(n).' },
  { w: 'code', id: 'c1', title: 'The handshake counter', q: 'Ten students all compare birthdays with each other. Every call to <code>compare</code> is one meeting, and the program counts them. Run it.',
    py: `n = 10
met = []                     # every meeting so far, as a pair

def compare(i, j):
    met.append((i, j))       # student i compares with student j

for i in range(n):
    for j in range(n):
        compare(i, j)
print("Steps:", len(met))`,
    java: J(`    static java.util.ArrayList<int[]> met = new java.util.ArrayList<>();   // every meeting so far, as a pair

    static void compare(int i, int j) {
        met.add(new int[]{i, j});        // student i compares with student j
    }

    public static void main(String[] args) {
        int n = 10;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                compare(i, j);
            }
        }
        System.out.println("Steps: " + met.size());
    }`), expect: 'Steps: 45',
    goal: '100 steps is wasteful: it compares Ali with Bea <em>and</em> Bea with Ali, and even Ali with himself. Change the inner loop so each pair meets exactly once. You should get <code>Steps: 45</code>, but 45 is not enough on its own: Bit also checks <em>who met whom</em>.', hint: 'Student i only needs to meet the students who come <em>after</em> them: start <code>j</code> at <code>i + 1</code>.', learn: '45 instead of 100: less than half the work. Now set n to 20 and press Run: you get 190, about four times 45. The work still quadruples when n doubles, so this is still O(n²). Big O ignores “half as much” and cares only about the shape of the growth.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Your app works fine with 100 users. Why should you still care about Big O before launch day?' }
]);

CASE('B2.4.2', [
  story(`<p>Mira looks for her friend’s name in a 1,000-page phone book (her grandma still has one!). Page by page would take ages. Grandma opens it in the middle, sees “M”, flips left… “Binary search!” gasps Mira. “Grandma, you’re an algorithm!”</p>`),
  panels([['🔦 Linear search', '<p>Check each item from the start until found (or the end).</p><ul><li>Works on <b>unsorted</b> data</li><li>Best case O(1), worst/average O(n)</li><li>Simple; fine for small lists</li></ul>'], ['✂️ Binary search', '<p>On <b>sorted</b> data: check the middle; if the target is smaller, discard the right half, else the left. Repeat.</p><ul><li>Needs sorted data</li><li>Worst case O(log n): 1,000,000 items in about 20 checks!</li></ul>']]),
  { w: 'search', id: 's1', title: 'Search race', q: 'Race linear against binary search for the same target. Count the comparisons each needs.' },
  { w: 'code', id: 'c0', title: 'Search the backpack', q: 'Mira’s game character carries a backpack. The <code>find</code> function should say where an item is, or −1 if it is not there. Run it: at the moment it always gives up.',
    py: `def find(items, target):
    # Check each item in turn. Return its index as soon as you find it.
    return -1          # reached only if the loop finishes without a match

bag = ["map", "rope", "torch", "apple", "key"]
print("torch is at", find(bag, "torch"))
print("crown is at", find(bag, "crown"))`,
    java: J(`    static int find(String[] items, String target) {
        // Check each item in turn. Return its index as soon as you find it.
        return -1;          // reached only if the loop finishes without a match
    }

    public static void main(String[] args) {
        String[] bag = {"map", "rope", "torch", "apple", "key"};
        System.out.println("torch is at " + find(bag, "torch"));
        System.out.println("crown is at " + find(bag, "crown"));
    }`), expect: ['torch is at 2', 'crown is at -1'],
    goal: 'Write the linear search inside <code>find</code>, so the program prints <code>torch is at 2</code> and <code>crown is at -1</code>. If an item is in the bag twice, the first one counts.', hint: 'Loop over the indexes 0 to length − 1. Inside the loop, <code>if</code> the item at that index equals the target, <code>return</code> the index straight away. (Java: compare strings with <code>.equals</code>.)', learn: 'The <code>return -1</code> sits <em>after</em> the loop on purpose: you can only be sure something is missing once you have checked everything. That is why “not found” is the worst case for a linear search.' },
  { w: 'code', id: 'c1', title: 'Peek inside binary search', q: 'Here are both searches side by side. Run it: both find 52 at index 7, and the last line shows −1 for a number that is not there.',
    expect: ['Checking 25', 'Checking 52', 'Checking 3'], goal: 'Make binary search show its working: each time it picks a middle item, print <code>Checking</code> followed by that value. You should see it check 25 and then 52, and for the missing 5 it should finish with <code>Checking 3</code>.', hint: 'Add one print straight after <code>mid</code> is calculated. The value at the middle is <code>items[mid]</code>.', learn: 'Ten numbers, and never more than four checks. Each check halves what is left: 10 → 5 → 2 → 1. A million sorted items would need only about 20.',
    py: `def linear_search(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1\n\ndef binary_search(items, target):\n    low, high = 0, len(items) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if items[mid] == target:\n            return mid\n        elif items[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nnums = [3, 8, 12, 19, 25, 31, 40, 52, 66, 71]\nprint(linear_search(nums, 52), binary_search(nums, 52))\nprint(binary_search(nums, 5))`,
    java: J(`    static int linearSearch(int[] items, int target) {\n        for (int i = 0; i < items.length; i++) {\n            if (items[i] == target) {\n                return i;\n            }\n        }\n        return -1;\n    }\n\n    static int binarySearch(int[] items, int target) {\n        int low = 0, high = items.length - 1;\n        while (low <= high) {\n            int mid = (low + high) / 2;\n            if (items[mid] == target) {\n                return mid;\n            } else if (items[mid] < target) {\n                low = mid + 1;\n            } else {\n                high = mid - 1;\n            }\n        }\n        return -1;\n    }\n\n    public static void main(String[] args) {\n        int[] nums = {3, 8, 12, 19, 25, 31, 40, 52, 66, 71};\n        System.out.println(linearSearch(nums, 52) + " " + binarySearch(nums, 52));\n        System.out.println(binarySearch(nums, 5));\n    }`) },
  { w: 'trace', id: 't1', title: 'Trace binary search', q: 'Searching for 66 in [3, 8, 12, 19, 25, 31, 40, 52, 66, 71].', lang: 'py',
    code: `low, high = 0, 9\nwhile low <= high:\n    mid = (low + high) // 2\n    if items[mid] == target:\n        return mid\n    elif items[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1`,
    steps: [{ hl: 1, vars: { low: 0, high: 9 } }, { hl: 3, vars: { low: 0, high: 9, mid: 4, 'items[mid]': 25 } }, { hl: 7, vars: { low: 5, high: 9, mid: 4 }, note: '25 < 66, so search the right half.' }, { hl: 3, vars: { low: 5, high: 9, mid: 7, 'items[mid]': 52 } }, { hl: 7, vars: { low: 8, high: 9, mid: 7 } }, { hl: 3, vars: { low: 8, high: 9, mid: 8, 'items[mid]': 66 } }, { hl: 5, out: '8', note: 'Found at index 8 in just 3 comparisons.' }],
    predict: { at: 3, var: 'mid', answer: '7', why: '(5 + 9) // 2 = 7.' } },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Binary search needs sorted data, and sorting costs time. When is it worth sorting first?' }
]);

CASE('B2.4.3', [
  story(`<p>The school’s sports day results arrive in random order. Mira must rank 9 runners. Bit offers two dances: <b>bubble sort</b> (neighbours swap, the biggest bubbles to the end) and <b>selection sort</b> (find the smallest, put it first, repeat).</p>`),
  { w: 'sorter', id: 's1', title: 'Sorting dance floor', q: 'Step through each algorithm. Count the comparisons and swaps. Which one swaps less?' },
  table(['', 'Bubble sort', 'Selection sort'], [['Idea', 'Repeatedly compare neighbours and swap if out of order; after each pass the largest remaining item is in place', 'Repeatedly select the smallest remaining item and swap it into the next position'], ['Time (worst / average)', 'O(n²)', 'O(n²)'], ['Best case', 'O(n) with an early-exit flag on already sorted data', 'O(n²): always scans everything'], ['Swaps', 'Many (up to n²/2)', 'At most n − 1'], ['Space', 'O(1): sorts in place', 'O(1): sorts in place']]),
  { w: 'code', id: 'c1', title: 'Code both sorts', q: 'Both sorts, ready to run. Bubble sort also reports how many passes it made. Look closely at the last line of output: the list was <em>already sorted</em>, and bubble sort still plodded through four passes.',
    py: `def bubble_sort(a):
    n = len(a)
    passes = 0
    for p in range(n - 1):
        passes = passes + 1
        for i in range(n - 1 - p):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
    print("Passes used:", passes)
    return a

def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        smallest = i
        for j in range(i + 1, n):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a

times = [13.2, 12.8, 14.1, 12.5, 13.9]
print(bubble_sort(times[:]))
print(selection_sort(times[:]))
print(bubble_sort([1, 2, 3, 4, 5]))      # already sorted!`,
    java: J(`    static void bubbleSort(double[] a) {
        int passes = 0;
        for (int p = 0; p < a.length - 1; p++) {
            passes++;
            for (int i = 0; i < a.length - 1 - p; i++) {
                if (a[i] > a[i + 1]) {
                    double t = a[i];
                    a[i] = a[i + 1];
                    a[i + 1] = t;
                }
            }
        }
        System.out.println("Passes used: " + passes);
    }

    static void selectionSort(double[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            int smallest = i;
            for (int j = i + 1; j < a.length; j++) {
                if (a[j] < a[smallest]) {
                    smallest = j;
                }
            }
            double t = a[i];
            a[i] = a[smallest];
            a[smallest] = t;
        }
    }

    public static void main(String[] args) {
        double[] t1 = {13.2, 12.8, 14.1, 12.5, 13.9};
        double[] t2 = t1.clone();
        double[] t3 = {1, 2, 3, 4, 5};          // already sorted!
        bubbleSort(t1);
        System.out.println(java.util.Arrays.toString(t1));
        selectionSort(t2);
        System.out.println(java.util.Arrays.toString(t2));
        bubbleSort(t3);
        System.out.println(java.util.Arrays.toString(t3));
    }`), expect: 'Passes used: 1',
    goal: 'Give bubble sort some common sense. If a whole pass makes <b>no swaps</b>, the list must be sorted, so stop. The already-sorted list should then report <code>Passes used: 1</code>.', hint: 'Use a true/false flag called <code>swapped</code>. Set it to false at the start of each pass, set it to true whenever a swap happens, and after the inner loop, leave the outer loop (<code>break</code>) if it is still false.', learn: 'With this flag, bubble sort’s best case drops from O(n²) to O(n): one pass to confirm nothing is out of place. Selection sort cannot do this trick, because it never learns whether the rest is in order.' },
  `<h3>Four little workhorses</h3><p>Sorting and searching get the fame, but four humbler loops do most of the daily work in real programs: <b>summing</b> a list, <b>averaging</b> it, <b>counting</b> how often something occurs, and finding the <b>largest or smallest</b> value. Each one walks the list once (so each is O(n)) and carries a single running value along with it.</p>`,
  { w: 'code', id: 'c2', title: 'The rain log', q: 'Mira logged a week of rainfall. The total and average are done. Run it.',
    py: `rain = [12, 0, 7, 0, 25, 3, 0]     # mm of rain each day this week

total = 0
for r in rain:
    total = total + r
print("Total:", total)
print("Average:", round(total / len(rain), 2))

# Count the dry days (0 mm) and find the wettest day.`,
    java: J(`    public static void main(String[] args) {
        int[] rain = {12, 0, 7, 0, 25, 3, 0};     // mm of rain each day this week

        int total = 0;
        for (int r : rain) {
            total = total + r;
        }
        System.out.println("Total: " + total);
        System.out.printf("Average: %.2f%n", total / (double) rain.length);

        // Count the dry days (0 mm) and find the wettest day.
    }`), expect: ['Dry days: 3', 'Wettest: 25'],
    goal: 'Add the other two workhorses with your own loop: <b>count</b> the days with 0 mm and find the <b>maximum</b>. Print <code>Dry days: 3</code> and <code>Wettest: 25</code>.', hint: 'Counting: start a counter at 0 and add 1 whenever the day’s rain equals 0. Maximum: start by assuming the first day is the wettest, then replace your champion whenever a bigger value turns up.', learn: 'Why start the maximum at the <em>first item</em> and not at 0? Try a list of temperatures that are all below zero and you will see: a champion of 0 would never be beaten.' },
  { w: 'fill', id: 'f1', title: 'One pass at a time', q: 'Start: <code>[5, 1, 4, 2]</code>. Write each list using commas, no spaces.', blanks: [['After one bubble-sort pass', '1,4,2,5'], ['After one selection-sort pass', '1,5,4,2']], hint: 'Bubble: compare neighbours left to right, swapping as you go. Selection: find the smallest, then make one swap.', why: 'Bubble: 5 swaps along to the end. Selection: the smallest (1) swaps with the first item.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Both sorts are O(n²). Why do we still learn them when faster sorts exist?' }
]);

CASE('B2.4.4', [
  story(`<p>Mira stands between two mirrors and sees herself repeated forever. Bit holds up a set of Russian dolls: “Open one, there’s a smaller one inside, until the tiniest doll that doesn’t open. That’s <b>recursion</b>: a problem solved using a smaller version of itself.”</p>`),
  `<p>A <span class="keyterm">recursive function</span> calls itself. It needs a <b>base case</b> (stops the recursion) and a <b>recursive case</b> (calls itself on a smaller problem that moves toward the base case).</p>`,
  { w: 'recur', id: 's1', title: 'Call stack explorer', fn: 'fact', q: 'Watch factorial calls stack up and then unwind. Then switch to Fibonacci and count the repeated calls.' },
  panels([['👍 Advantages', '<ul><li>Elegant, short code for naturally recursive problems (trees, fractals, divide and conquer)</li><li>Mirrors mathematical definitions</li></ul>'], ['👎 Disadvantages', '<ul><li>Each call uses stack memory; too deep → <b>stack overflow</b></li><li>Can be slower than loops</li><li>Some recursions repeat work (naive Fibonacci is O(2ⁿ))</li><li>Harder to trace</li></ul>']]),
  { w: 'code', id: 'c1', title: 'Your first recursion', q: 'Two recursive functions. Each has a base case that stops it and a recursive case that hands a smaller job to itself. Run it.',
    expect: 'Sum to 7: 28', goal: 'Write your own recursive function <code>sum_to(n)</code> (Java: <code>sumTo</code>) that returns 1 + 2 + … + n, and print <code>Sum to 7: 28</code>. No loops allowed!', hint: 'Think like the Russian dolls: the sum up to n is just n plus the sum up to n − 1. And the smallest doll? The sum up to 1 is 1.', learn: 'You never added seven numbers. You told the computer how to shrink the problem by one and when to stop, and the call stack did the rest: 7 + (6 + (5 + (4 + (3 + (2 + 1))))).',
    py: `def factorial(n):\n    if n <= 1:            # base case\n        return 1\n    return n * factorial(n - 1)   # recursive case\n\ndef countdown(n):\n    if n == 0:\n        print("Lift off! 🚀")\n    else:\n        print(n)\n        countdown(n - 1)\n\nprint(factorial(5))\ncountdown(3)`,
    java: J(`    static long factorial(int n) {\n        if (n <= 1) {  // base case\n            return 1;\n        }\n        return n * factorial(n - 1);     // recursive case\n    }\n\n    static void countdown(int n) {\n        if (n == 0) {\n            System.out.println("Lift off!");\n        } else {\n            System.out.println(n);\n            countdown(n - 1);\n        }\n    }\n\n    public static void main(String[] args) {\n        System.out.println(factorial(5));\n        countdown(3);\n    }`) },
  `<h3>Recursion at work: quicksort</h3><p>Bubble and selection sort are both O(n²). Recursion opens the door to something faster. <span class="keyterm">Quicksort</span> picks one item as the <b>pivot</b>, shuffles everything smaller to its left and everything bigger to its right, and drops the pivot in between. The pivot is now in its final place for good. Then quicksort does exactly the same thing to the left part and to the right part, by calling itself. A part with one item or none is the base case.</p><p>On average that is O(n log n), far better than O(n²) on big lists, and it needs very little extra memory. Its weakness: a run of unlucky pivots (always the largest or smallest item) drags it back to O(n²). Recursion also powers a tidy version of binary search (search the left half or the right half by calling yourself) and the famous Towers of Hanoi puzzle.</p>`,
  { w: 'code', id: 'c2', title: 'Watch quicksort divide and conquer', q: 'Run it and read the pivot lines. After each one, find the pivot in the list: everything to its left is smaller and everything to its right is bigger.',
    py: `def quicksort(a, low, high):
    if low >= high:                  # base case: one item or none
        return
    pivot = a[high]                  # use the last item as the pivot
    wall = low                       # items left of the wall belong before the pivot
    for i in range(low, high):
        if a[i] < pivot:
            a[i], a[wall] = a[wall], a[i]
            wall = wall + 1
    a[wall], a[high] = a[high], a[wall]     # drop the pivot at the wall
    print("pivot", pivot, "->", a)
    quicksort(a, low, wall - 1)      # now sort the part before the pivot
    quicksort(a, wall + 1, high)     # and the part after it

nums = [42, 7, 19, 73, 3, 28]
quicksort(nums, 0, len(nums) - 1)
print(nums)`,
    java: `import java.util.Arrays;\n\n` + J(`    static void quicksort(int[] a, int low, int high) {
        if (low >= high) {  // base case: one item or none
            return;
        }
        int pivot = a[high];             // use the last item as the pivot
        int wall = low;                  // items left of the wall belong before the pivot
        for (int i = low; i < high; i++) {
            if (a[i] < pivot) {
                int t = a[i];
                a[i] = a[wall];
                a[wall] = t;
                wall = wall + 1;
            }
        }
        // drop the pivot at the wall
        int t = a[wall];
        a[wall] = a[high];
        a[high] = t;
        System.out.println("pivot " + pivot + " -> " + Arrays.toString(a));
        quicksort(a, low, wall - 1);     // now sort the part before the pivot
        quicksort(a, wall + 1, high);    // and the part after it
    }

    public static void main(String[] args) {
        int[] nums = {42, 7, 19, 73, 3, 28};
        quicksort(nums, 0, nums.length - 1);
        System.out.println(Arrays.toString(nums));
    }`), expect: '[73, 42, 28, 19, 7, 3]',
    goal: 'The leaderboard wants the biggest score first. Change <b>one character</b> so quicksort sorts from largest to smallest and the final line reads <code>[73, 42, 28, 19, 7, 3]</code>.', hint: 'Which items get sent to the left of the wall? Right now it is the ones smaller than the pivot.', learn: 'One comparison decides the whole order. Everything else in the algorithm (pick a pivot, split, recurse on both sides) stays exactly the same.' },
  { w: 'quiz', id: 'q2', title: 'Quicksort’s bad day', q: 'This quicksort always takes the <b>last</b> item as its pivot. Which list makes it perform worst?', options: ['A list that is already sorted', 'A list in random order', 'A list with only two items', 'A list where the middle-sized value happens to be last'], answer: 0, hints: [null, 'Random order usually gives pivots somewhere in the middle, which split the list nicely.', 'Two items are sorted in a single step, whatever the pivot.', 'A middle-sized pivot is the dream: it splits the list into two equal halves.'], why: 'On a sorted list the last item is always the largest, so every split is as lopsided as possible: one part holds everything else and the other is empty. That takes about n rounds of about n comparisons: O(n²). Cleverer pivot choices avoid this.' },
  { w: 'quiz', id: 'q1', title: 'Missing base case', q: 'What happens when this runs? <code class="snip">def f(n):\n    return n + f(n - 1)</code>', options: ['It stops with a RecursionError', 'It returns 0 when n reaches 0', 'It returns n after one call', 'It returns the sum of 1 to n'], answer: 0, hints: [null, 'Nothing tells it to stop at 0. After f(0) comes f(-1), then f(-2). Where is the line that stops it?', 'It never gets the chance to return anything, because each call waits on another call.', 'It would, if only it had a base case to stop at.'], why: 'With no base case, nothing stops it. The calls pile up on the call stack until Python gives up with a RecursionError (a stack overflow).' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Recursion asks you to trust that the smaller problem gets solved. Where else in life do you break a big task into a smaller copy of itself?' }
]);

CASE('B2.4.5', [
  story(`<p>A recursive function prints a mysterious pattern. Mira can’t guess it by reading, so she traces each call on sticky notes, stacking them up and peeling them off. The pattern appears like magic.</p>`),
  { w: 'trace', id: 't1', title: 'Trace the call stack', q: 'Trace <code>mystery(3)</code>. Notice the print <em>after</em> the recursive call: output happens as the stack unwinds.', lang: 'py',
    code: `def mystery(n):\n    if n == 0:\n        return\n    mystery(n - 1)\n    print("*" * n)\n\nmystery(3)`,
    steps: [{ hl: 7, vars: { 'call stack': 'mystery(3)' } }, { hl: 4, vars: { 'call stack': 'mystery(3) → mystery(2)' } }, { hl: 4, vars: { 'call stack': 'mystery(3) → mystery(2) → mystery(1)' } }, { hl: 4, vars: { 'call stack': '… → mystery(1) → mystery(0)' } }, { hl: 3, vars: { 'call stack': 'mystery(0) returns' }, note: 'Base case reached: no more calls.' }, { hl: 5, vars: { 'call stack': 'back in mystery(1)' }, out: '*' }, { hl: 5, vars: { 'call stack': 'back in mystery(2)' }, out: '**' }, { hl: 5, vars: { 'call stack': 'back in mystery(3)' }, out: '***', note: 'The stars grow because each print runs after its smaller call has finished.' }],
    predict: { at: 6, var: 'output', answer: '**', why: 'mystery(2) prints "*" × 2 after mystery(1) has finished.' } },
  { w: 'fill', id: 'f1', title: 'Trace by hand', q: 'Here are two recursive functions. Work out what they return: <code class="snip">def g(n):\n    if n == 1:\n        return 1\n    return n + g(n - 1)\n\ndef p(b, e):\n    if e == 0:\n        return 1\n    return b * p(b, e - 1)</code>', blanks: [['g(4)', '10', 'numeric'], ['p(2, 5)', '32', 'numeric'], ['How many calls does g(4) make in total?', '4', 'numeric']], hint: 'Write each call on its own line, indented one step further, until you hit the base case. Then fill in the answers from the bottom up.', why: 'g(4) = 4 + g(3) = 4 + 3 + g(2) = 4 + 3 + 2 + g(1) = 10, which is four calls. p multiplies 2 by itself five times: 32.' },
  { w: 'code', id: 'c1', title: 'Recursive challenge: reverse a string', q: 'The base case is written: a string of one letter (or none) is its own reverse. The recursive case is missing, so for now the function just hands the word back. Run it.',
    py: `def reverse(s):
    if len(s) <= 1:          # base case: nothing left to flip
        return s
    # recursive case: reverse the rest, then put the first letter at the end
    return s

print(reverse("hello"))`,
    java: J(`    static String reverse(String s) {
        if (s.length() <= 1) {  // base case: nothing left to flip
            return s;
        }
        // recursive case: reverse the rest, then put the first letter at the end
        return s;
    }

    public static void main(String[] args) {
        System.out.println(reverse("hello"));
    }`), expect: 'olleh',
    goal: 'Write the recursive case so the program prints <code>olleh</code>.', hint: 'The reverse of “hello” is the reverse of “ello” with “h” stuck on the end. “Everything after the first letter” is <code>s[1:]</code> in Python and <code>s.substring(1)</code> in Java.', learn: 'Trace it: reverse("hello") waits for reverse("ello"), which waits for reverse("llo")… down to "o". Then the letters are attached on the way back up: o, ol, oll, olle, olleh.' },
  { w: 'code', id: 'c2', title: 'Recursive challenge: Fibonacci', q: 'In the Fibonacci sequence each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13… The two base cases are done. Run it to see what a missing recursive case does.',
    py: `def fib(n):
    if n <= 1:               # base cases: fib(0) is 0 and fib(1) is 1
        return n
    # recursive case: add the two Fibonacci numbers before this one
    return 0

for i in range(8):
    print(fib(i), end=" ")
print()
print("fib(10) =", fib(10))`,
    java: J(`    static int fib(int n) {
        if (n <= 1) {  // base cases: fib(0) is 0 and fib(1) is 1
            return n;
        }
        // recursive case: add the two Fibonacci numbers before this one
        return 0;
    }

    public static void main(String[] args) {
        for (int i = 0; i < 8; i++) {
            System.out.print(fib(i) + " ");
        }
        System.out.println();
        System.out.println("fib(10) = " + fib(10));
    }`), expect: ['0 1 1 2 3 5 8 13', 'fib(10) = 55'],
    goal: 'Write the recursive case so the first line reads <code>0 1 1 2 3 5 8 13</code> and the last reads <code>fib(10) = 55</code>.', hint: 'This function calls itself <b>twice</b>: once for the number one step back and once for the number two steps back.', learn: 'It works, but look at the cost: fib(10) calls fib(9) and fib(8), and fib(9) calls fib(8) all over again. The same answers are recomputed again and again, which is why this version is O(2ⁿ). Elegant is not always efficient.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'What tracing technique (stack drawing, sticky notes, indentation) worked best for you? Add it to your wisdom.' }
]);

/* ===================== B2.5 File processing ===================== */
CASE('B2.5.1', [
  story(`<p>Mira’s game forgets everyone’s high scores the moment it closes. Variables live in RAM and vanish. “We need to write them to a <b>file</b>,” says Bit, “so they survive until next time.”</p>`),
  `<p>The simplest kind is a <span class="keyterm">sequential file</span>: records stored one after another, like lines in a notebook. You read it from the top, in order, and you cannot jump straight to record 500. That makes it slow for looking things up and perfect for jobs that go through everything anyway: activity logs, overnight batch processing at a bank, archives of old data.</p>`,
  table(['Operation', 'Python', 'Java', 'Notes'], [
    ['Open for reading', '<code>open("f.txt", "r")</code>', '<code>new BufferedReader(new FileReader("f.txt"))</code>', 'Error if file is missing'],
    ['Open for writing', '<code>open("f.txt", "w")</code>', '<code>new FileWriter("f.txt")</code>', 'Creates the file or <b>overwrites</b> it'],
    ['Open for appending', '<code>open("f.txt", "a")</code>', '<code>new FileWriter("f.txt", true)</code>', 'Adds to the end'],
    ['Read a line', '<code>f.readline()</code> / <code>for line in f:</code>', '<code>reader.readLine()</code>', 'Returns empty / null at end of file'],
    ['Write', '<code>f.write("text\\n")</code>', '<code>writer.write("text\\n")</code>', 'Remember the newline'],
    ['Close', '<code>f.close()</code> or use <code>with</code>', '<code>close()</code> or try-with-resources', 'Saves (flushes) data and frees the file']
  ]),
  { w: 'code', id: 'c1', title: 'High-score keeper', q: 'This writes two scores to a file, appends a third, then reads everything back and finds the champion. Run it.',
    goal: 'Dev has just scored 155. Add his score to the file <em>before</em> the reading part, so the output includes <code>Dev scored 155</code> and <code>Champion: Dev 155</code>. Careful: Mira’s, Arjun’s and Siti’s scores must survive!', hint: 'Copy the three-line block that added Siti. The mode matters: <code>"a"</code> (Python) or the extra <code>true</code> (Java) means append. Open the file for plain writing and everything already in it is wiped.', learn: 'Write mode starts the file from empty; append mode adds to the end. Mixing them up is one of the classic ways to lose data, which is why your mission checked that the old scores were still there.',
    py: `with open("scores.txt", "w") as f:\n    f.write("Mira,120\\n")\n    f.write("Arjun,95\\n")\n\nwith open("scores.txt", "a") as f:\n    f.write("Siti,140\\n")\n\nbest_name, best = "", -1\nwith open("scores.txt", "r") as f:\n    for line in f:\n        name, score = line.strip().split(",")\n        print(name, "scored", score)\n        if int(score) > best:\n            best_name, best = name, int(score)\nprint("🏆 Champion:", best_name, best)`,
    java: `import java.io.*;\n\n` + J(`    public static void main(String[] args) throws IOException {\n        String path = "/files/scores.txt";\n        try (FileWriter w = new FileWriter(path)) {\n            w.write("Mira,120\\n");\n            w.write("Arjun,95\\n");\n        }\n        try (FileWriter w = new FileWriter(path, true)) {   // append\n            w.write("Siti,140\\n");\n        }\n        String bestName = "";\n        int best = -1;\n        try (BufferedReader r = new BufferedReader(new FileReader(path))) {\n            String line;\n            while ((line = r.readLine()) != null) {\n                String[] parts = line.split(",");\n                System.out.println(parts[0] + " scored " + parts[1]);\n                int s = Integer.parseInt(parts[1]);\n                if (s > best) {\n                    best = s;\n                    bestName = parts[0];\n                }\n            }\n        }\n        System.out.println("Champion: " + bestName + " " + best);\n    }`), expect: ['Mira scored 120', 'Dev scored 155', 'Champion: Dev 155'] },
  { w: 'order', id: 'o1', title: 'The safe file routine', q: 'Every file job follows the same four beats. Put them in order.', items: ['Open the file in the correct mode', 'Check it opened (handle FileNotFound errors)', 'Read or write the data', 'Close the file (or let with / try-with-resources do it)'], why: 'Open, check, use, close. Closing matters: it makes sure everything you wrote is really saved and lets other programs use the file. Python’s <code>with</code> and Java’s try-with-resources close it for you even if something goes wrong.' },
  { w: 'quiz', id: 'q1', title: 'Oops moment', q: 'Mira opens <code>scores.txt</code> in <code>"w"</code> mode to add one new score. What happens to the old scores?', options: ['They are erased: "w" overwrites the file', 'They stay; the new score is added at the end', 'Python refuses to open the file', 'The new score is inserted at the top'], answer: 0, hints: [null, 'That is what append mode ("a") does. Write mode is less polite.', 'Python opens it without a murmur. That is the danger.', 'There is no “insert at the top” mode for a sequential file.'], why: 'Write mode starts with an empty file. Use append mode "a" to keep existing data.' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Files can hold personal data. What should a responsible programmer do to protect a file of students’ scores?' }
]);
