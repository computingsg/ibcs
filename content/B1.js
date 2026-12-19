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

CASE('B1.1.1', [
  story(`<p>The school’s Robotics Club asks Mira for “an app to sort out the CCA sign-ups”. Bit immediately starts coding. Mira grabs its arm: “Wait! We don’t even know what ‘sort out’ means yet.” Twenty minutes of questions later, they discover the real problem: clubs fill up unfairly because the sign-up form opens at different times for different classes.</p>`),
  `<p>A <span class="keyterm">problem specification</span> is a clear, agreed description of a problem and what a successful solution must do, written <em>before</em> designing or coding. It keeps everyone (clients, users, developers) solving the same problem.</p>`,
  { w: 'cards', id: 'c1', title: 'Parts of a problem specification', cards: [
    ['📝 Problem statement', 'A concise description of the problem and why it matters. “Students in later classes can’t get into popular CCAs because sign-ups open unequally.”'],
    ['🎯 Objectives / goals', 'What the solution should achieve: “Every student gets a fair chance at their top 3 choices.”'],
    ['🚧 Constraints and limitations', 'Restrictions: budget, deadline, must run on school Chromebooks, must follow data-protection rules.'],
    ['📥 Inputs', 'Data the system receives: student ID, ranked choices, club capacities.'],
    ['📤 Outputs', 'What it produces: club allocation list, email to each student, waiting lists.'],
    ['✅ Evaluation criteria', 'How we’ll judge success: allocation finishes within 1 minute; 90% of students get one of their top 2 choices; no club over capacity.'],
    ['👥 Stakeholders and scope', 'Who is involved or affected, and what is in or out of scope (e.g. paying CCA fees is out of scope).']] },
  { w: 'bins', id: 'b1', title: 'Sort the specification', bins: ['Input', 'Output', 'Constraint', 'Evaluation criterion'], items: [
    ['Each student’s top 3 club choices', 0], ['A list of students allocated to each club', 1], ['Must be finished before the term starts in 3 weeks', 2], ['No student is placed in more than one club', 3], ['Must work on the school’s existing laptops', 2], ['Club capacities set by teachers', 0], ['Students rate the process 4/5 or higher in a survey', 3], ['A confirmation email to each student', 1]] },
  { w: 'reveal', id: 'p1', title: 'Your turn: specify it', q: 'Your hawker-centre friend wants “a system to reduce queues at lunch”. Write a problem statement, two inputs, two outputs, one constraint and one evaluation criterion.', a: 'Example: <b>Problem:</b> lunchtime queues exceed 20 minutes, losing customers. <b>Inputs:</b> orders placed (time, items), stall preparation times. <b>Outputs:</b> estimated pick-up time for each order, alert when food is ready. <b>Constraint:</b> stall owners have only a phone; budget under $50/month. <b>Evaluation:</b> average waiting time in the queue drops below 8 minutes within a month.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Think of a time you solved the wrong problem because you didn’t ask enough questions first. What question would have saved you?' }
]);

CASE('B1.1.2', [
  story(`<p>Mira’s family is planning a week-long trip to Japan. Her dad is overwhelmed: flights, hotels, trains, food, budget, a grandmother who can’t walk far. Mira smiles: “This is just a big problem. Let’s use the four superpowers.”</p>`),
  table(['Concept', 'What it means', 'Trip-planning example'], [
    ['<b>Decomposition</b>', 'Breaking a complex problem into smaller, more manageable parts', 'Split into flights, accommodation, daily itineraries, budget, accessibility'],
    ['<b>Pattern recognition</b>', 'Spotting similarities, trends or repeated structures, within or between problems', 'Every day needs: transport, meals, one main activity, rest. Last year’s Korea trip had the same structure'],
    ['<b>Abstraction</b>', 'Focusing on the important details and ignoring the irrelevant ones, often by creating a simplified model', 'For train planning, only times, stations and lifts matter, not the colour of the trains'],
    ['<b>Algorithmic design</b>', 'Creating a precise, step-by-step solution that can be followed (by a person or computer)', 'For each day: pick the activity, find the nearest accessible station, book a restaurant within 500 m']
  ]),
  { w: 'match', id: 'm1', title: 'Name the superpower', pairs: [
    ['A map of the MRT that shows stations and lines but not real distances', 'Abstraction'],
    ['Splitting “organise sports day” into venue, events, equipment, volunteers', 'Decomposition'],
    ['Noticing that every recipe has ingredients, steps and a cooking time', 'Pattern recognition'],
    ['Writing exact instructions to make kaya toast that anyone could follow', 'Algorithmic design']] },
  { w: 'order', id: 'o1', title: 'An algorithm for tea', q: 'Algorithms must be precise and in the right order. Arrange these steps for making a cup of teh (tea).', items: ['Fill the kettle with water', 'Switch on the kettle and wait for it to boil', 'Put a tea bag in the cup', 'Pour hot water into the cup', 'Wait 3 minutes, then remove the tea bag', 'Add condensed milk and stir'] },
  { w: 'reveal', id: 'p1', title: 'Abstraction challenge', q: 'You’re designing a school timetable app. List 4 details that matter and 4 you can safely ignore.', a: '<b>Matter:</b> subjects, teachers, rooms and their capacity, time slots, clashes. <b>Ignore:</b> the colour of the classroom walls, teachers’ favourite food, the brand of whiteboard markers, students’ shoe sizes. Abstraction is choosing the right level of detail for <em>this</em> problem.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Which of the four concepts do you already use most in daily life? Give an example from this week.' }
]);

CASE('B1.1.3', [
  story(`<p>Computational thinking isn’t only for programmers. Mira interviews people around her: a nurse scheduling shifts, a football coach analysing matches, a baker scaling up recipes. Every one of them decomposes, spots patterns, abstracts and follows algorithms, often without knowing the names.</p>`),
  { w: 'cards', id: 'c1', title: 'Computational thinking out in the world', cards: [
    ['🏥 Hospital scheduling', '<b>Decompose</b> into wards and shifts; <b>patterns</b> in busy days (Monday mornings); <b>abstract</b> each nurse into skills and availability; <b>algorithm</b> assigns shifts fairly.'],
    ['⚽ Sports analytics', '<b>Decompose</b> a match into possessions; <b>patterns</b> in where goals come from; <b>abstract</b> players into positions and stats; <b>algorithm</b> suggests tactics.'],
    ['🚌 Public transport', '<b>Decompose</b> the city into zones; <b>patterns</b> in rush hours; <b>abstract</b> the network as a map of stops and lines; <b>algorithm</b> finds the fastest route.'],
    ['🧑‍🍳 Cooking', '<b>Decompose</b> a dinner party into dishes; <b>patterns</b> across recipes; <b>abstract</b> a recipe to quantities and timings; <b>algorithm</b> = the recipe itself.']] },
  { w: 'multi', id: 'm1', title: 'Spot computational thinking', q: 'A teacher plans a science fair for 300 students. Which of these are examples of computational thinking?', options: ['Splitting the work into judging, layout, registration and prizes', 'Noticing that each project needs a table, a power socket and a poster board', 'Drawing a floor plan showing only tables, sockets and exits', 'Choosing a favourite colour for the banner', 'Writing a step-by-step check-in procedure for volunteers'], answers: [0, 1, 2, 4], why: 'Decomposition, pattern recognition, abstraction and algorithmic design. The banner colour is a matter of taste, not a computational step.' },
  { w: 'reveal', id: 'p1', title: 'Mini mission: plan a class party', q: 'Apply all four concepts to planning a class party for 30 people. Write one sentence for each.', a: '<b>Decomposition:</b> food, games, decorations, budget, invitations. <b>Patterns:</b> past parties ran out of drinks first; every game needs a host and materials. <b>Abstraction:</b> for food, track only headcount, dietary needs and cost per person. <b>Algorithm:</b> 1) collect dietary needs, 2) set a budget per person, 3) order food 3 days ahead, 4) assign game hosts, 5) send reminders the day before.' },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'Interview someone you know about their job. Which computational thinking concept do they use most, perhaps without realising?' }
]);

CASE('B1.1.4', [
  story(`<p>Bit hands Mira a flowchart from an old engineer’s notebook: “What does this machine do?” Nobody left any comments. Mira picks up a pencil and becomes the computer: one box at a time, writing down every variable as it changes. That’s <b>tracing</b>.</p>`),
  `<p>A <span class="keyterm">flowchart</span> shows an algorithm with standard symbols. To trace it, follow the arrows step by step, recording variable values in a <b>trace table</b>.</p>`,
  table(['Symbol', 'Shape', 'Meaning'], [['Terminator', 'Rounded rectangle', 'Start or end'], ['Input / output', 'Parallelogram', 'Read data in or display data out'], ['Process', 'Rectangle', 'An action or calculation, e.g. total ← total + i'], ['Decision', 'Diamond', 'A yes/no question; two arrows leave it'], ['Flow line', 'Arrow', 'The order of steps']]),
  { w: 'trace', id: 't1', title: 'Trace the mystery flowchart', q: 'Step through with N = 5. Watch the highlighted box and the trace table grow. What does this algorithm compute?', svg: FLOW_SUM,
    steps: [
      { hl: 'start', note: 'Start here.' },
      { hl: 'in', vars: { N: 5 }, note: 'The user enters N = 5.' },
      { hl: 'init', vars: { N: 5, total: 0, i: 1 } },
      { hl: 'loop', note: 'Is i ≤ N? 1 ≤ 5, yes.' },
      { hl: 'even', note: '1 mod 2 = 1, not even: go to i ← i + 1.' },
      { hl: 'inc', vars: { N: 5, total: 0, i: 2 } },
      { hl: 'loop', note: '2 ≤ 5, yes.' },
      { hl: 'even', note: '2 mod 2 = 0: even!' },
      { hl: 'add', vars: { N: 5, total: 2, i: 2 } },
      { hl: 'inc', vars: { N: 5, total: 2, i: 3 } },
      { hl: 'loop', note: '3 ≤ 5, yes. 3 is odd, so skip the add.' },
      { hl: 'inc', vars: { N: 5, total: 2, i: 4 } },
      { hl: 'even', note: '4 ≤ 5 and 4 is even.' },
      { hl: 'add', vars: { N: 5, total: 6, i: 4 } },
      { hl: 'inc', vars: { N: 5, total: 6, i: 5 } },
      { hl: 'loop', note: '5 ≤ 5, yes; 5 is odd, skip.' },
      { hl: 'inc', vars: { N: 5, total: 6, i: 6 } },
      { hl: 'loop', note: '6 ≤ 5? No: leave the loop.' },
      { hl: 'out', out: '6' },
      { hl: 'end', note: 'Case solved: it adds up all the even numbers from 1 to N.' }],
    predict: { at: 13, var: 'total', answer: '6', why: 'total was 2, and i = 4 is even, so total becomes 2 + 4 = 6.' } },
  { w: 'fill', id: 'f1', title: 'Predict without stepping', q: 'Using the same flowchart, what is output for these inputs?', blanks: [['N = 4', '6', 'numeric'], ['N = 10', '30', 'numeric'], ['N = 1', '0', 'numeric']], why: '2+4 = 6; 2+4+6+8+10 = 30; with N = 1 there are no even numbers, so 0.' },
  { w: 'code', id: 'c1', title: 'From flowchart to code', q: 'Here is the same algorithm in code. Run it, then change it to add the <b>odd</b> numbers instead. (Expect 9 for N = 5.)',
    py: `N = int(input("N? "))\ntotal = 0\ni = 1\nwhile i <= N:\n    if i % 2 == 0:\n        total = total + i\n    i = i + 1\nprint(total)`, stdin: '5',
    java: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int N = 5;          // try other values!\n        int total = 0;\n        int i = 1;\n        while (i <= N) {\n            if (i % 2 == 0) {\n                total = total + i;\n            }\n            i = i + 1;\n        }\n        System.out.println(total);\n    }\n}`, expect: '9' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Did tracing step by step reveal anything you would have missed by just reading the flowchart? What will you do differently next time you debug?' }
]);
