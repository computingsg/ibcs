/* B1 Computational thinking: Thinker's Tower */

const FLOW_STYLE = 'font-family="Nunito, sans-serif" font-size="14" text-anchor="middle"';
function flowBox(id, x, y, w, hgt, text, shape) {
  const t = text.split('|').map((s, i, a) => `<text x="${x}" y="${y + 5 + (i - (a.length - 1) / 2) * 17}">${s}</text>`).join('');
  if (shape === 'term') return `<g data-node="${id}"><rect x="${x - w / 2}" y="${y - hgt / 2}" width="${w}" height="${hgt}" rx="${hgt / 2}" fill="#FEF0D2" stroke="#F59E0B" stroke-width="2.5"/>${t}</g>`;
  if (shape === 'io') return `<g data-node="${id}"><path d="M${x - w / 2 + 14} ${y - hgt / 2} H${x + w / 2 + 14} L${x + w / 2 - 14} ${y + hgt / 2} H${x - w / 2 - 14} Z" fill="#E3F0FF" stroke="#3A9BFF" stroke-width="2.5"/>${t}</g>`;
  if (shape === 'dec') return `<g data-node="${id}"><path d="M${x} ${y - hgt / 2} L${x + w / 2} ${y} L${x} ${y + hgt / 2} L${x - w / 2} ${y} Z" fill="#FCE1EF" stroke="#EC4899" stroke-width="2.5"/>${t}</g>`;
  return `<g data-node="${id}"><rect x="${x - w / 2}" y="${y - hgt / 2}" width="${w}" height="${hgt}" rx="6" fill="#fff" stroke="#24213a" stroke-width="2"/>${t}</g>`;
}
const arrow = (x1, y1, x2, y2, label, lx, ly) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/>${label ? `<text x="${lx}" y="${ly}" font-weight="800" font-size="13">${label}</text>` : ''}`;
const DEFS = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#24213a"/></marker></defs>';

/* Each chart gets its own name for the arrowhead, because an id may appear only once on a page. */
const ownArrow = (svg, n) => svg.replace('id="ah"', 'id="ah' + n + '"').replace(/url\(#ah\)/g, 'url(#ah' + n + ')');

/* Flowchart: sum of even numbers 1..N */
const FLOW_SUM = `<svg viewBox="0 0 560 510" role="img" aria-label="Flowchart that adds the even numbers from 1 to N" ${FLOW_STYLE}>${DEFS}
${flowBox('start', 200, 30, 120, 40, 'START', 'term')}
${arrow(200, 50, 200, 78)}
${flowBox('in', 200, 100, 160, 42, 'INPUT N', 'io')}
${arrow(200, 121, 200, 148)}
${flowBox('init', 200, 172, 170, 46, 'total ← 0|i ← 1')}
${arrow(200, 195, 200, 228)}
${flowBox('loop', 200, 270, 150, 80, 'i ≤ N ?', 'dec')}
${arrow(200, 310, 200, 343, 'yes', 220, 330)}
${flowBox('even', 200, 380, 160, 74, 'i mod 2 = 0 ?', 'dec')}
${arrow(280, 380, 380, 380, 'yes', 325, 372)}
${flowBox('add', 450, 380, 140, 44, 'total ← total + i')}
${arrow(200, 417, 200, 458, 'no', 180, 440)}
<path d="M450 402 V470 H272" fill="none" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/>
${flowBox('inc', 200, 480, 140, 40, 'i ← i + 1')}
<path d="M130 480 H40 V270 H123" fill="none" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/>
${arrow(275, 270, 398, 270, 'no', 345, 262)}
${flowBox('out', 470, 230 + 40, 120, 42, 'OUTPUT total', 'io')}
${arrow(470, 291, 470, 318)}
${flowBox('end', 470, 335, 100, 32, 'END', 'term')}
</svg>`;


/* Flowchart: linear search through a short list */
const FLOW_FIND = `<svg viewBox="0 0 600 450" role="img" aria-label="Flowchart of a linear search: check each item in turn until the target is found or the list runs out" ${FLOW_STYLE}>${DEFS}
${flowBox('start', 190, 26, 110, 36, 'START', 'term')}
${arrow(190, 44, 190, 70)}
${flowBox('init', 190, 92, 130, 40, 'i ← 0')}
${arrow(190, 112, 190, 140)}
${flowBox('more', 190, 186, 190, 88, 'i < length ?', 'dec')}
${arrow(190, 230, 190, 258, 'yes', 212, 250)}
${flowBox('hit', 190, 308, 230, 96, 'list[i] = target ?', 'dec')}
${arrow(305, 308, 390, 308, 'yes', 345, 300)}
${flowBox('found', 472, 308, 140, 42, 'OUTPUT i', 'io')}
${arrow(190, 356, 190, 392, 'no', 170, 380)}
${flowBox('inc', 190, 414, 130, 40, 'i ← i + 1')}
<path d="M125 414 H36 V186 H93" fill="none" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/>
${arrow(285, 186, 384, 186, 'no', 335, 178)}
${flowBox('none', 472, 186, 150, 42, 'OUTPUT “none”', 'io')}
${arrow(472, 329, 472, 395)}
${flowBox('end', 472, 414, 100, 34, 'END', 'term')}
<path d="M561 186 H584 V414 H524" fill="none" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/>
</svg>`;

/* The six standard symbols, drawn as a legend */
const FLOW_LEGEND = `<svg viewBox="0 0 720 150" role="img" aria-label="The six standard flowchart symbols: terminator, process, decision, input or output, flowline and connector" font-family="Nunito, sans-serif" font-size="13" text-anchor="middle">${DEFS}
<rect x="14" y="30" width="96" height="40" rx="20" fill="#FEF0D2" stroke="#F59E0B" stroke-width="2.5"/><text x="62" y="55">START</text><text x="62" y="100" font-weight="800">Terminator</text><text x="62" y="118">start or stop</text>
<rect x="134" y="30" width="96" height="40" rx="5" fill="#fff" stroke="#24213a" stroke-width="2"/><text x="182" y="55">x ← x + 1</text><text x="182" y="100" font-weight="800">Process</text><text x="182" y="118">do something</text>
<path d="M302 22 L354 50 L302 78 L250 50 Z" fill="#FCE1EF" stroke="#EC4899" stroke-width="2.5"/><text x="302" y="55">x &gt; 5 ?</text><text x="302" y="100" font-weight="800">Decision</text><text x="302" y="118">yes or no</text>
<path d="M388 30 H476 L462 70 H374 Z" fill="#E3F0FF" stroke="#3A9BFF" stroke-width="2.5"/><text x="425" y="55">INPUT x</text><text x="425" y="100" font-weight="800">Input / output</text><text x="425" y="118">data in or out</text>
<line x1="500" y1="50" x2="574" y2="50" stroke="#24213a" stroke-width="2" marker-end="url(#ah)"/><text x="538" y="100" font-weight="800">Flowline</text><text x="538" y="118">what comes next</text>
<circle cx="652" cy="50" r="19" fill="#E8F8EE" stroke="#15803d" stroke-width="2.5"/><text x="652" y="55">A</text><text x="652" y="100" font-weight="800">Connector</text><text x="652" y="118">joins two parts</text>
</svg>`;

/* Trace steps are generated by actually running each algorithm, so the table can never drift from the chart. */
function stepsSumEven(N) {
  const s = [{ hl: 'start', note: 'One way in. Pencil ready?' }, { hl: 'in', vars: { N }, note: `Somebody types ${N}.` }];
  let total = 0, i = 1;
  s.push({ hl: 'init', vars: { N, total, i }, note: 'Two fresh variables get their first values.' });
  for (;;) {
    if (i > N) { s.push({ hl: 'loop', note: `Is ${i} ≤ ${N}? No. Take the “no” exit: we are out of the loop.` }); break; }
    s.push({ hl: 'loop', note: `Is ${i} ≤ ${N}? Yes, so keep going down.` });
    if (i % 2 === 0) { s.push({ hl: 'even', note: `${i} mod 2 is 0, so ${i} is even. Take the “yes” exit.` }); total += i; s.push({ hl: 'add', vars: { N, total, i }, note: `total grows by ${i}.` }); }
    else s.push({ hl: 'even', note: `${i} mod 2 is 1, so ${i} is odd. Take the “no” exit and skip the adding box.` });
    i++; s.push({ hl: 'inc', vars: { N, total, i } });
  }
  s.push({ hl: 'out', out: String(total) }, { hl: 'end', note: 'Mystery solved: this chart adds up every even number from 1 to N.' });
  return s;
}
function stepsFind(list, target) {
  const s = [{ hl: 'start', note: `The list is [${list.join(', ')}] and the target is ${target}.` }];
  let i = 0; const row = () => ({ i, 'list[i]': i < list.length ? list[i] : '(past the end)' });
  s.push({ hl: 'init', vars: row() });
  for (;;) {
    if (i >= list.length) { s.push({ hl: 'more', note: `Is ${i} < ${list.length}? No: we have run out of list.` }, { hl: 'none', out: 'none' }); break; }
    s.push({ hl: 'more', note: `Is ${i} < ${list.length}? Yes, there is still something to check.` });
    if (list[i] === target) { s.push({ hl: 'hit', note: `Is ${list[i]} equal to ${target}? Yes!` }, { hl: 'found', out: String(i) }); break; }
    s.push({ hl: 'hit', note: `Is ${list[i]} equal to ${target}? No. Move along.` });
    i++; s.push({ hl: 'inc', vars: row() });
  }
  s.push({ hl: 'end', note: 'It checked one item at a time, from the front. That is a linear search, and you will code it in Code Canyon.' });
  return s;
}
function stepsSaving() {
  let savings = 40, price = 120, weeks = 0;
  const s = [{ hl: 1, vars: { savings } }, { hl: 2, vars: { savings, price } }, { hl: 3, vars: { savings, price, weeks } }];
  for (;;) {
    if (!(savings < price)) { s.push({ hl: 4, note: `Is ${savings} < ${price}? No. The loop ends, even though the two numbers are exactly equal.` }); break; }
    s.push({ hl: 4, note: `Is ${savings} < ${price}? Yes, so go round again.` });
    savings += 15; s.push({ hl: 5, vars: { savings, price, weeks } });
    price -= 5; s.push({ hl: 6, vars: { savings, price, weeks } });
    weeks += 1; s.push({ hl: 7, vars: { savings, price, weeks } });
  }
  s.push({ hl: 8, out: String(weeks), note: 'Four trips round the loop. Counting iterations is just tracing with a tally.' });
  return s;
}
const S_SUM = stepsSumEven(5), S_FIND = stepsFind([12, 5, 31, 8], 31), S_SAVE = stepsSaving();

CASE('B1.1.1', [
  story(`<p>Friday, 3 pm. The canteen committee marches into the computing lab. “The canteen is a disaster. Build us an app!” Bit already has a code editor open. Mira gently closes its lid.</p><p>“An app that does <em>what</em>, Bit? Nobody has told us what is actually going wrong.” A detective who chases suspects before knowing the crime wastes weeks. So Mira does the thing that feels slow and turns out to be fast: she opens an empty case file and spends five lunchtimes in the canteen with a stopwatch.</p>`),
  `<p>That case file has a proper name. A <span class="keyterm">problem specification</span> is a clear, agreed description of a problem and of what a good solution has to do, written <em>before</em> anybody designs or codes anything. It has six pages. Tap each one to read what Mira wrote.</p>`,
  { w: 'cards', id: 'c1', title: 'Open the case file', cards: [
    ['📝 1. Problem statement', 'What is wrong, and why anyone should care. Short, specific, no fuzzy words. <em>“At lunch, students wait 14 minutes on average to be served, and about 1 in 5 gives up and skips the meal.”</em>'],
    ['🚧 2. Constraints and limitations', 'The fences you must stay inside. <b>Resources:</b> $300, four weeks, two student developers. <b>Technology:</b> it has to run on the stalls’ old Android tablets. <b>Outside rules:</b> the school’s data-protection policy.'],
    ['🎯 3. Objectives and goals', 'First the direction, then the milestones. <b>High-level objective:</b> make lunch calmer and fairer. <b>Specific goals:</b> average wait under 6 minutes by the end of Term 2; fewer than 5% of students skipping lunch by Week 8.'],
    ['📥 4. Input specifications', 'What goes in, described exactly: its format, its type and what to expect of it. <em>Student ID (6 digits), stall (picked from a list), dish codes, pick-up slot (HH:MM). Orders arrive in a rush between 10:00 and 11:30.</em>'],
    ['📤 5. Output specifications', 'What comes out: its format, its content and how it is presented. <em>For stalls, a big-print cooking list sorted by pick-up time. For students, a “ready” alert with an order number. For the committee, a weekly chart of waiting times.</em>'],
    ['✅ 6. Evaluation criteria', 'How you will judge the finished thing. Is it <b>effective</b> (did waits fall)? <b>Efficient</b> (more orders served per minute)? <b>Accurate</b> (right dish, right student)? <b>Usable</b> (a new student can order unaided)? <b>Maintainable</b> (next year’s team can add a stall)?']] },
  clue('🔎 The stopwatch test', `<p>Words like <em>slow</em>, <em>messy</em> and <em>inefficient</em> can mean ten different things to ten people. A problem statement is ready when a stranger could <b>measure</b> it and could tell you <b>why it matters</b>. Numbers beat adjectives, and “what and why” beats “how”.</p>`),
  { w: 'quiz', id: 'q1', title: 'Which statement survives?', q: 'Four people hand Mira a problem statement. Only one passes the stopwatch test. Which?', options: [
    'The canteen is inefficient, and almost every student we asked is unhappy about it.',
    'We need a mobile app with online ordering, so that nobody queues for 14 minutes.',
    'At lunch, students wait 14 minutes on average, and about 1 in 5 skips the meal.',
    'Stall 3 is the slowest of the stalls, so it should hire two more staff at lunch.'], answer: 2,
    hints: ['Inefficient how? Slow service, wrong orders, too few seats? There is nothing here you could measure.', 'That is a solution wearing a problem’s coat. It has a number in it, but it has already decided what to build.', null, 'Another solution in disguise, and it blames one stall before any evidence is in.'],
    why: 'It says what is wrong with a number you can check, says why it matters (hungry students), and does not smuggle in a solution.' },
  { w: 'bins', id: 'b1', title: 'File the evidence', q: 'Mira’s notebook is a jumble. Drop each note onto the right page of the case file.', bins: ['Constraint', 'Input', 'Output', 'Evaluation criterion'], items: [
    ['The whole project may cost at most $300', 0, 'A limit on resources. It fences in every possible solution.'],
    ['The dish codes a student taps when ordering', 1, 'Data the system receives.'],
    ['A cooking list on the stall’s screen, sorted by pick-up time', 2, 'Something the system produces for a person to use.'],
    ['It must run on the tablets the stalls already own', 0, 'A technical limit: no new hardware allowed.'],
    ['Nine out of ten students rate ordering as “easy” in a survey', 3, 'A yardstick for judging the finished system (usability).'],
    ['The pick-up slot each student chooses', 1, 'It comes from the user and goes into the system.'],
    ['A “your food is ready” alert on the student’s phone', 2, 'Produced by the system and sent out.'],
    ['Fewer than 1 order in 100 goes to the wrong student', 3, 'A measurable test of accuracy, used after the system is built.']],
    why: 'Inputs flow in, outputs flow out, constraints fence you in, and evaluation criteria are the yardsticks you agree on before you build.' },
  { w: 'multi', id: 'm1', title: 'Wish or goal?', q: 'The high-level objective is “make lunch calmer and fairer”. That sets the direction, but you cannot tick it off. Which of these are <b>specific goals</b> that would show real progress towards it?', options: [
    'Cut the average wait from 14 minutes to under 6 by the end of Term 2',
    'Make the queues much shorter soon',
    'Fewer than 5% of students skip lunch, measured by a Week 8 survey',
    'Have the best canteen in Singapore',
    'From Week 3, every stall hands over its first pre-order within 2 minutes of the bell'], answers: [0, 2, 4],
    why: 'A specific goal has a number and a deadline, so you can check it. “Much shorter soon” and “the best canteen” are wishes: nobody could ever prove you had hit them or missed them.' },
  { w: 'match', id: 'e1', title: 'Five ways to judge a solution', q: 'Match each of the committee’s questions to the quality it is really asking about.', pairs: [
    ['Did the average wait actually drop below 6 minutes?', 'Effectiveness'],
    ['Does a stall now serve more students per minute with the same staff?', 'Efficiency'],
    ['Does each student get exactly the dishes they ordered?', 'Accuracy'],
    ['Can a brand-new student place an order with no help?', 'Usability'],
    ['Can next year’s team add a new stall without rewriting everything?', 'Maintainability']],
    hint: 'Effective means it solves the problem at all. Efficient means it does so without wasting time or effort.', why: 'Effective: it solves the problem. Efficient: it does so with little waste. Accurate: its results are right. Usable: people can work it. Maintainable: it can be changed later.' },
  { w: 'reveal', id: 'p1', title: 'Open your own case file', q: 'Pick something that genuinely annoys you this week: the library printer queue, group-project chaos, a recycling corner that always overflows. Write a problem statement that passes the stopwatch test, then add one constraint, one input, one output and one evaluation criterion.', a: 'One possible file. <b>Problem:</b> the Level 3 recycling corner overflows by Wednesday every week, so cleaners tip everything into general waste. <b>Constraint:</b> no budget, and only one collection a week. <b>Input:</b> a photo or a tap when a bin is three-quarters full. <b>Output:</b> a message to the student green team naming the bin. <b>Evaluation:</b> no overflow on any Friday check for a whole term. Yours will differ. Check it against the stopwatch test: could a stranger measure it, and do they know why it matters?' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Think of a time you worked hard on the wrong problem because nobody stopped to pin it down. Which one question, asked at the start, would have saved you?' }
]);

CASE('B1.1.2', [
  story(`<p>The case file is done, and the canteen problem now sits on the desk like a ball of tangled earphones. “Where do we even start?” groans Bit.</p><p>Mira unrolls a small canvas pouch. Four tools. “These are what computer scientists reach for before they touch a keyboard. Together they are called <b>computational thinking</b>, and none of them needs a computer.”</p>`),
  `<h3>🧩 Tool 1: Decomposition</h3><p><span class="keyterm">Decomposition</span> means breaking a complex problem into smaller parts that are easier to manage. There is no formula for it, but a few questions shake a problem loose:</p><ul><li>Are there natural stages or steps?</li><li>Which bits repeat, so I can group them?</li><li>Which parts are independent, so they can be solved separately and in any order?</li><li>Could I draw it?</li><li>Could I explain it to a five-year-old?</li></ul><p>Mira’s first cut of “lunch”: ordering, paying, cooking, collecting, seating. Five small puzzles instead of one monster.</p>`,
  bit(`Each part should have <b>one clear job</b>. This is the <em>single responsibility principle</em>. My test: if I need the word “and” to say what a part does, I split it again. You will meet this idea again when you build objects in Object Orchard.`),
  { w: 'bins', id: 'b1', title: 'One job each?', q: 'Bit had a go at decomposing the pre-order system. Which of its parts are ready, and which are still doing too much?', bins: ['One clear job ✔', 'Split it again ✂'], items: [
    ['Take a payment', 0, 'One job, easy to test on its own.'],
    ['Take orders and cook the food and wash the trays', 1, 'Three jobs glued together with “and”.'],
    ['Send the “ready” alert', 0, 'One job.'],
    ['Handle everything about stalls', 1, '“Everything” is a warning sign: menus, opening hours and stock are separate jobs.'],
    ['Work out the pick-up time for one order', 0, 'One job with a clear input and a clear output.'],
    ['Manage users, menus and reports', 1, 'Three unrelated jobs. A change to reports should not risk breaking menus.']],
    why: 'Small parts with one job each can be built, tested and fixed separately, and often by different people at the same time.' },
  `<h3>🔁 Tool 2: Pattern recognition</h3><p><span class="keyterm">Pattern recognition</span> is spotting similarities, trends and regularities, in the data, in the problem, or between this problem and one you have already solved. Find a pattern and you can reuse a solution instead of inventing a new one. Ask: what repeats? What changes in a regular way over time? Which parts always behave the same way together?</p><p>Here are Mira’s stopwatch notes for the noodle stall queue on Monday:</p>`,
  table(['Time', '12:30', '12:35', '12:40', '12:45', '12:50'], [['Students queuing', '8', '14', '20', '26', '?']], 'center'),
  { w: 'fill', id: 'f1', title: 'Crack the pattern', q: 'Detectives predict. Fill in the gaps.', blanks: [['Every 5 minutes the queue grows by', '6', 'numeric'], ['Queue at 12:50', '32', 'numeric'], ['Queue at 13:00 if nothing changes', '44', 'numeric']], hint: 'Subtract each number from the one after it.', why: 'A constant gap of 6 means the rule is: queue = 8 + 6 × (number of 5-minute steps). Once you have the rule you can predict any time, not just the next one. That jump from examples to a rule is called generalizing.' },
  { w: 'code', id: 'c1', title: 'Teach the pattern to a computer', q: 'A pattern you can state as a rule is a pattern a computer can use. This program prints Monday’s queue. Run it first to see it work.',
    py: `start = 8      # students at 12:30\nstep = 6       # extra students every 5 minutes\n\nqueue = start\nfor n in range(5):\n    print(queue, end=" ")\n    queue = queue + step`,
    java: `public class Main {\n    public static void main(String[] args) {\n        int start = 8;      // students at 12:30\n        int step = 6;       // extra students every 5 minutes\n\n        int queue = start;\n        for (int n = 0; n < 5; n++) {\n            System.out.print(queue + " ");\n            queue = queue + step;\n        }\n    }\n}`,
    expect: '5 14 23 32 41', goal: 'Fridays are worse: the queue starts at <b>5</b> and grows by <b>9</b> every five minutes. Change two numbers so the program prints <code>5 14 23 32 41</code>.', hint: 'Only <code>start</code> and <code>step</code> need to change. The loop is the pattern; the numbers are just today’s details.', learn: 'You changed two values and reused the whole program. That is the pay-off of spotting a pattern: one solution, many days.' },
  `<h3>🎭 Tool 3: Abstraction</h3><p><span class="keyterm">Abstraction</span> is filtering out the details that do not matter so you can focus on the ones that do, usually by building a simplified model. The MRT map is a famous one: it keeps stations, lines and interchanges, and throws away real distances and every building above ground. It is “wrong” and it is perfect for its job.</p><p>The hard part is deciding what counts as essential. Ask: what is this model <em>for</em>? What are the fewest inputs and outputs it needs? If I delete this detail, does the model still answer my question? Could a fixed value become a variable?</p>`,
  { w: 'bins', id: 'b2', title: 'Keep it or bin it?', q: 'Mira wants a model that predicts how long the lunch queue will be. Which details belong in it?', bins: ['Keep in the model', 'Leave out'], items: [
    ['How many students arrive each minute', 0, 'Arrivals are what make a queue grow.'],
    ['How long each dish takes to cook', 0, 'Cooking time decides how fast the queue shrinks.'],
    ['The colour of the trays', 1, 'Changing it would not move the queue by one second.'],
    ['How many stalls are open today', 0, 'More stalls serve more students at once.'],
    ['Which football team the stall owner supports', 1, 'True, perhaps interesting, and irrelevant to this question.'],
    ['Whether it is raining', 0, 'Easy to overlook! On wet days nobody goes out for lunch, so arrivals jump.'],
    ['The song playing on the canteen speakers', 1, 'No effect on waiting time.']],
    why: 'A detail earns its place only if changing it would change the answer. That is why rain makes the cut and tray colour does not.' },
  `<h3>🪜 Tool 4: Algorithmic design</h3><p>An <span class="keyterm">algorithm</span> is a set of step-by-step instructions for solving a problem or reaching a result. A good one is clear, precise enough that nobody has to guess, and efficient. Designing one means asking: what exactly am I solving? What goes in and what comes out? Where are the decisions? Where does something repeat? A handy last check is to talk a friend through it. The step you stumble over is the step that is missing.</p>`,
  { w: 'order', id: 'o1', title: 'Design the pick-up algorithm', q: 'Mira sketched how the system should give each order a pick-up slot, then dropped her cards. Put the steps back in a working order.', items: [
    'Receive the order and note the time now',
    'Look up the cooking time of each dish in the order',
    'Take the longest of those cooking times',
    'Find the first pick-up slot later than now plus that time',
    'If that slot is already full, move to the next slot and check again',
    'Tell the student their pick-up slot'],
    why: 'Inputs first, then processing, then output. Notice the decision (is the slot full?) and the repeat (check the next one): almost every real algorithm has both.' },
  { w: 'match', id: 'm1', title: 'Which tool is in use?', q: 'Four scenes from around school. Name the tool.', pairs: [
    ['Planning sports day as venue, events, equipment and helpers', 'Decomposition'],
    ['Noticing the printer jams every time someone uses the thick paper', 'Pattern recognition'],
    ['A seating plan that shows only names and desks', 'Abstraction'],
    ['Fire-drill instructions that anyone could follow without asking a question', 'Algorithmic design']],
    why: 'Split it, spot what repeats, strip it to what matters, then write the steps. The four tools usually get used together and often more than once.' },
  { w: 'reveal', id: 'p1', title: 'Explain it like I’m five', q: 'Choose something complicated that you know well (a game you play, your journey to school, how your CCA runs a competition). Decompose it into four to six parts, each with one clear job, using words a five-year-old would know.', a: 'Mira’s example, a football match for a five-year-old: <b>1.</b> two teams, <b>2.</b> a ball, <b>3.</b> a goal at each end, <b>4.</b> a rule: no hands, <b>5.</b> a clock, <b>6.</b> a referee who decides arguments. If you could not find simple words for a part, that is a clue you have not fully understood that part yet. That is useful to know, and worth chasing.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Which of the four tools do you already use without thinking about it, and which one feels least natural? What is one situation this week where you could try the unfamiliar one on purpose?' }
]);

CASE('B1.1.3', [
  story(`<p>For work-shadow day, Mira and Bit get passes to a tech company that has five teams on five floors. Mira expects five completely different ways of working.</p><p>By the third floor she is grinning. Different screens, different jargon, and yet every team reaches for the same four tools from her pouch. Bit keeps a tally on its arm.</p>`),
  `<p>Computational thinking is a way of <em>framing</em> a problem so that a computer can help solve it. That is why it turns up all over computer science: the fields change, the toolkit does not. Tap each floor to read Mira’s field notes.</p>`,
  { w: 'cards', id: 'c1', title: 'Five floors, one toolkit', cards: [
    ['💻 Floor 1: Software development', 'The team is building the canteen pre-order app. <b>Decompose:</b> separate modules for menus, ordering, payment and alerts. <b>Patterns:</b> they keep a log of bug types they have met before, so the next one is found faster. <b>Abstract:</b> an <code>Order</code> object hides its inner workings and is reused everywhere (hello, Object Orchard). <b>Algorithm:</b> the exact rules for when a “ready” alert is sent, and to whom.'],
    ['📊 Floor 2: Data analysis', 'An analyst is studying a year of canteen sales. <b>Decompose:</b> clean the data, put it in consistent units, then analyse it. <b>Patterns:</b> soup sells out on rainy days and drinks peak in hot months, so stock can be planned. <b>Abstract:</b> a handful of key numbers, such as sales growth each month, with the rest filtered out. <b>Algorithm:</b> a script that extracts, transforms and loads the data the same way every night.'],
    ['🤖 Floor 3: Machine learning', 'This team trains a model to recognize dishes from tray photos. <b>Decompose:</b> collect data, extract features, train, evaluate, deploy. <b>Patterns:</b> the network learns which shapes and textures tell laksa from mee siam. <b>Abstract:</b> each messy photo becomes a set of features and a label. <b>Algorithm:</b> the design of the network itself: how many layers, which activation functions, how it is optimized. (More in Mind Mountain.)'],
    ['🗄️ Floor 4: Database design', '<b>Decompose:</b> design in three stages: conceptual (what things exist), logical (which tables and keys), physical (how it is stored). <b>Patterns:</b> the same queries come up again and again, so those get indexes to speed them up. <b>Abstract:</b> a table keeps only what the system needs about a student and ignores the rest. <b>Algorithm:</b> transactions that update data in safe steps so it never ends up half-changed. (More in Data Docks.)'],
    ['🛡️ Floor 5: Network security', '<b>Decompose:</b> split “keep us safe” into physical security, the network itself, and the apps on top. <b>Patterns:</b> known attack signatures, such as a flood of requests (DDoS) or look-alike phishing emails, are spotted early. <b>Abstract:</b> general security models and protocols that work without everyone needing to know the maths inside. <b>Algorithm:</b> encryption protocols such as TLS that scramble data step by step. (More in Network Nexus.)']] },
  { w: 'bins', id: 'b1', title: 'Bit’s tally', q: 'Bit scribbled what it saw but forgot which tool each note belongs to. Sort them.', bins: ['Decomposition', 'Pattern recognition', 'Abstraction', 'Algorithmic design'], items: [
    ['Splitting a machine-learning project into collecting, training, evaluating and deploying', 0, 'One big job cut into phases that can each be planned and checked.'],
    ['Recognizing that this flood of traffic looks just like last month’s DDoS attack', 1, 'A regularity matched against something seen before.'],
    ['Describing a student in the database by ID, name and class only', 2, 'Essential details kept, the rest left out on purpose.'],
    ['Writing the exact steps that extract, transform and load sales data every night', 3, 'A precise, repeatable sequence of steps.'],
    ['Noticing the same three queries are run thousands of times a day', 1, 'A repeated behaviour, spotted so it can be exploited (with an index).'],
    ['Dividing the app into menu, ordering, payment and alert modules', 0, 'Each module is a smaller problem with one job.'],
    ['Watching five key numbers instead of ten thousand rows of sales', 2, 'A simplified view that hides detail irrelevant to the decision.'],
    ['Specifying each step two computers take to agree on an encryption key', 3, 'Unambiguous instructions that a machine can follow.']],
    why: 'Whatever the field, the moves are the same: split, spot, simplify, specify.' },
  { w: 'order', id: 'o1', title: 'Rebuild the pipeline', q: 'On Floor 3 the whiteboard got wiped. Put the phases of the machine-learning project back in order.', items: ['Collect photos of trays', 'Extract the features that describe each photo', 'Train the model on labelled examples', 'Evaluate it on photos it has never seen', 'Deploy it to the canteen tills'], why: 'Decomposition often produces a natural sequence. Each phase needs the output of the one before, which is why skipping evaluation is so risky.' },
  { w: 'quiz', id: 'q1', title: 'Emergency on Floor 5', q: 'At 2:14 pm a dashboard shows 40,000 requests a second hitting the login page from thousands of different addresses. An analyst says “DDoS” within ten seconds. Which tool did that, and why was it so fast?', options: [
    'Pattern recognition: the traffic looked like attacks seen before',
    'Decomposition: the analyst split the network into smaller parts',
    'Abstraction: the analyst ignored the unimportant requests',
    'Algorithmic design: the analyst followed the steps of a response plan'], answer: 0,
    hints: [null, 'Splitting the network up helps you decide where to defend. It does not tell you what this flood is.', 'Ignoring detail comes later, when modelling the attack. First the analyst had to recognize it.', 'Following steps comes after the diagnosis. Something had to tell the analyst which plan to open.'],
    why: 'Recognizing a known pattern lets you reuse a known response. Without it, every attack would have to be analysed from scratch.' },
  { w: 'match', id: 'm1', title: 'Who abstracts what?', q: 'Every floor hides some messy detail behind a simpler idea. Match the team to its abstraction.', pairs: [
    ['Software development', 'An object whose methods can be called without knowing how they work inside'],
    ['Data analysis', 'A few key numbers standing in for a mountain of records'],
    ['Machine learning', 'Features and labels standing in for raw photos'],
    ['Database design', 'Tables and relationships standing in for real people and things'],
    ['Network security', 'A standard protocol used without redoing the mathematics']],
    why: 'Abstraction is how each field keeps its problems small enough to think about.' },
  { w: 'reveal', id: 'p1', title: 'Report to the committee', q: 'The canteen committee asks: “Why should we trust that this ‘computational thinking’ is more than a buzzword?” In four or five sentences, <b>explain</b> how one team used all four tools to move from a messy problem to something a computer can solve. Choose any floor.', a: 'A strong explanation links each tool to what it made possible. For example: <em>“The software team could not build ‘a canteen app’ in one go, so they decomposed it into ordering, payment and alerts, which let three people work at once. Because they had logged bugs from earlier projects, they recognized familiar patterns and fixed them quickly. They abstracted an order into one object, so the same code served every stall. Finally they designed the alert algorithm as exact steps, because a computer cannot act on ‘tell students roughly when it’s ready’. Each tool turned something vague into something a computer could carry out.”</em> Notice the word <b>because</b>: explaining means giving reasons, not just listing.' },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'Pick a field outside computing that you care about (medicine, music, sport, cooking, law). Where does one of the four tools show up there? Describe a concrete moment.' }
]);

CASE('B1.1.4', [
  story(`<p>While clearing out the old tuck shop, Bit finds a yellowed diagram taped inside the till. Boxes, diamonds, arrows. No title, no author. “What does it <em>do</em>?”</p><p>Mira sharpens a pencil. “Only one way to find out. We pretend to be the machine. One box at a time, and we write down every value the moment it changes.” That patient walk-through has a name: <b>tracing</b>.</p>`),
  `<p>A <span class="keyterm">flowchart</span> is a diagram that shows the steps of a process, its decisions and the order things happen in, clearly enough that nobody has to guess. The shapes are an international standard (ISO 5807), so a flowchart drawn in Singapore reads the same in São Paulo.</p>`,
  fig(ownArrow(FLOW_LEGEND, 3), 'The standard symbols. A decision always asks a question with exactly two ways out, and those exits should be labelled.'),
  clue('🧭 Reading rules', `<p>Flow usually runs top to bottom and left to right. Follow the arrows, never your instinct. At a diamond, answer the question with the values you have <em>right now</em>, then take that exit. An arrow that loops back up means a repeat.</p>`),
  { w: 'trace', id: 't1', title: 'Trace the tuck-shop mystery', q: 'Step through with N = 5. The glowing box is where you are; the table is your notebook. What is this chart working out?', svg: ownArrow(FLOW_SUM, 1), steps: S_SUM,
    predict: { at: S_SUM.findIndex(x => x.hl === 'add' && x.vars.i === 4), var: 'total', answer: '6', why: 'total was 2 and the chart is about to add i, which is 4. So total becomes 6. Always use the value a variable holds at this moment, not the one it started with.' } },
  { w: 'fill', id: 'f1', title: 'Now without the stepper', q: 'Same flowchart, new inputs. Trace on paper (or in your head) and predict the output.', blanks: [['N = 4', '6', 'numeric'], ['N = 10', '30', 'numeric'], ['N = 1', '0', 'numeric']], hint: 'List the even numbers from 1 up to N, then add them.', why: '2 + 4 = 6. 2 + 4 + 6 + 8 + 10 = 30. With N = 1 the loop runs once, finds 1 is odd, and total never moves from 0. Small and awkward inputs like 1 are the ones worth testing.' },
  { w: 'trace', id: 't2', title: 'A second chart: where is 31?', q: 'This one hunts through the list [12, 5, 31, 8] for the target 31. Positions are counted from 0. Step through and watch which diamond gets asked what.', svg: ownArrow(FLOW_FIND, 2), steps: S_FIND,
    predict: { at: S_FIND.map((x, k) => x.hl === 'inc' ? k : -1).filter(k => k >= 0)[1], var: 'i', answer: '2', why: 'i was 1 and the box says i ← i + 1, so i becomes 2. That is the position where 31 lives.' } },
  { w: 'fill', id: 'f2', title: 'Push the chart to its edges', q: 'Use the same search chart and the same list, [12, 5, 31, 8].', blanks: [['Output when the target is 8', '3', 'numeric'], ['Output when the target is 12', '0', 'numeric'], ['How many times is “list[i] = target ?” asked when the target is 99?', '4', 'numeric']], hint: 'For 99, keep going until “i &lt; length ?” finally says no.', why: '8 is at position 3 and 12 is at position 0. For 99 the chart compares all four items, then i reaches 4, “i < length?” says no, and it outputs “none”. A missing item is the slowest case for this search.' },
  { w: 'trace', id: 't3', title: 'How many times round?', q: 'A favourite tracing question: how many times does a loop run? Mira has $40 and saves $15 a week. The headphones she wants cost $120, and the shop knocks $5 off every week. Guess the number of weeks, then step through to check.', lang: 'py',
    code: `savings = 40\nprice = 120\nweeks = 0\nwhile savings < price:\n    savings = savings + 15\n    price = price - 5\n    weeks = weeks + 1\nprint(weeks)`, steps: S_SAVE,
    predict: { at: S_SAVE.map((x, k) => x.hl === 5 ? k : -1).filter(k => k >= 0)[1], var: 'savings', answer: '70', why: 'After week 1 savings was 55. Add 15 and it is 70. The loop changes two things at once, which is exactly why writing each value down beats guessing.' } },
  { w: 'code', id: 'c1', title: 'From chart to code', q: 'Here is the tuck-shop flowchart written as a program. Run it first: with N = 5 it prints 6, just as your trace said.',
    py: `N = int(input("N? "))\ntotal = 0\ni = 1\nwhile i <= N:\n    if i % 2 == 0:\n        total = total + i\n    i = i + 1\nprint(total)`, stdin: '5',
    java: `public class Main {\n    public static void main(String[] args) {\n        int N = 5;\n        int total = 0;\n        int i = 1;\n        while (i <= N) {\n            if (i % 2 == 0) {\n                total = total + i;\n            }\n            i = i + 1;\n        }\n        System.out.println(total);\n    }\n}`,
    expect: '9', goal: 'Change <b>one</b> diamond so the program adds up the <b>odd</b> numbers instead. For N = 5 it should print <code>9</code>.', hint: 'The diamond is the <code>if</code> line. An odd number leaves a remainder of 1 when divided by 2.', learn: '1 + 3 + 5 = 9. You changed one decision and the whole algorithm changed its meaning. That is why tracing pays such close attention to diamonds.' },
  { w: 'reveal', id: 'p1', title: 'Draw one, swap one', q: 'Draw a flowchart for something you do every day that includes at least one decision and one loop (snoozing an alarm is a classic). Then hand it to a friend and ask them to trace it out loud <em>without</em> you explaining. What did they get stuck on?', a: 'Things friends commonly trip over: a diamond with unlabelled exits, a diamond with three exits, an arrow that goes nowhere, or a loop with no way out (“snooze” forever!). Each one is a place where your chart made the reader guess. Fix those and your flowchart is doing its job. Any drawing tool with shapes will do, and so will paper.' },
  tok(`<p><b>Think bigger.</b> Computational thinking is powerful, and that is exactly why it deserves a second look. When you abstract, <em>who decides</em> what gets ignored? If a pattern-spotting system has never seen cases like yours, what happens to you? Can a perfectly traced algorithm still be unfair?</p>`),
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'When you traced step by step, did anything surprise you that you would have missed by just glancing at the chart? How could that habit help the next time your code misbehaves?' }
]);
