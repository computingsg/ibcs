/* A1 Computer fundamentals: Silicon Workshop */

/* ===================== A1.1 Computer hardware and operation ===================== */
CASE('A1.1.1', [
  story(`<p>It’s Mira’s first day at the Silicon Workshop. Her old laptop freezes every time she opens a video call, and Bit whispers: <em>“Want to see what’s actually going on in there?”</em> They shrink down to the size of a grain of sand and land inside the <b>central processing unit (CPU)</b>, a city where billions of tiny instructions are handled every second.</p>`),
  `<p>The CPU is the computer’s <span class="keyterm">engine</span>: it runs program instructions and coordinates how data moves around the system. Think of it as a busy kitchen. There are <b>workers</b> (components), <b>tiny countertops</b> right beside them (registers), and <b>corridors</b> that carry things in and out (buses).</p>`,
  fig(`<svg viewBox="0 0 720 300" role="img" aria-label="Diagram of a CPU with control unit, ALU and registers connected to memory by address, data and control buses">
  <rect x="10" y="10" width="420" height="280" rx="22" fill="#FFE3E3" stroke="#FF6B6B" stroke-width="3"/><text x="30" y="40" font-weight="900" font-size="18" fill="#c43c3c">CPU</text>
  <rect x="30" y="60" width="170" height="90" rx="14" fill="#fff" stroke="#24213a" stroke-width="2"/><text x="115" y="95" text-anchor="middle" font-weight="900">Control Unit</text><text x="115" y="118" text-anchor="middle" font-size="12">the conductor: decodes,</text><text x="115" y="134" text-anchor="middle" font-size="12">sends control signals</text>
  <rect x="230" y="60" width="180" height="90" rx="14" fill="#fff" stroke="#24213a" stroke-width="2"/><text x="320" y="95" text-anchor="middle" font-weight="900">ALU</text><text x="320" y="118" text-anchor="middle" font-size="12">arithmetic (+ − × ÷)</text><text x="320" y="134" text-anchor="middle" font-size="12">and logic (AND, OR, =, &gt;)</text>
  <g font-size="12" font-weight="800">${['PC', 'IR', 'MAR', 'MDR', 'AC'].map((r, i) => `<rect x="${30 + i * 78}" y="180" width="68" height="40" rx="10" fill="#fff" stroke="#FF6B6B" stroke-width="2"/><text x="${64 + i * 78}" y="205" text-anchor="middle">${r}</text>`).join('')}</g>
  <text x="30" y="250" font-size="12">Registers: tiny, ultra-fast storage inside the CPU</text>
  <rect x="560" y="40" width="150" height="230" rx="18" fill="#fff" stroke="#24213a" stroke-width="2"/><text x="635" y="70" text-anchor="middle" font-weight="900">Main memory</text><text x="635" y="90" text-anchor="middle" font-size="12">(RAM)</text>
  ${[['Address bus', 120, '#3A9BFF', 'one way →'], ['Data bus', 170, '#22C55E', '⇄ two way'], ['Control bus', 220, '#F59E0B', '⇄ signals']].map(([n, y, c, d]) => `<line x1="430" y1="${y}" x2="560" y2="${y}" stroke="${c}" stroke-width="8" stroke-linecap="round"/><text x="495" y="${y - 10}" text-anchor="middle" font-size="12" font-weight="800" fill="${c}">${n}</text><text x="495" y="${y + 20}" text-anchor="middle" font-size="11">${d}</text>`).join('')}
  </svg>`, 'The CPU crew: two key components, five special registers, and three buses linking it to memory.'),
  terms([
    ['Control unit (CU)', 'The conductor. It decodes instructions and sends control signals so every part does the right thing at the right time.'],
    ['Arithmetic logic unit (ALU)', 'The calculator and judge. It does arithmetic and logical comparisons.'],
    ['Program counter (PC)', 'Holds the memory address of the <em>next</em> instruction to fetch.'],
    ['Instruction register (IR)', 'Holds the instruction currently being decoded and executed.'],
    ['Memory address register (MAR)', 'Holds the address in memory that is about to be read from or written to.'],
    ['Memory data register (MDR)', 'Holds the data just read from memory, or about to be written to it.'],
    ['Accumulator (AC)', 'Holds the results of calculations done by the ALU.']
  ]),
  clue('The three buses', `<p>A <b>bus</b> is a set of parallel wires carrying signals. The <b>address bus</b> carries addresses one way, from the CPU to memory (“I want what’s at address 200”). The <b>data bus</b> carries the actual data in both directions. The <b>control bus</b> carries commands and status signals such as <em>read</em>, <em>write</em> and the clock.</p>`),
  { w: 'match', id: 'm1', title: 'Who does what in the CPU crew?', pairs: [
    ['Program counter', 'Remembers where the next instruction lives'],
    ['MAR', 'Holds the address being accessed right now'],
    ['MDR', 'Holds the data travelling to or from memory'],
    ['Accumulator', 'Keeps the result of the latest calculation'],
    ['Control unit', 'Decodes instructions and sends control signals'],
    ['ALU', 'Adds, subtracts and compares']], why: 'Registers are tiny notepads inside the CPU, each with one job. The control unit conducts, and the ALU does the sums.' },
  `<h3>Single-core, multi-core and co-processors</h3>
  <p>Early CPUs had one <b>core</b> (one complete processing unit), so they did one instruction stream at a time. Modern chips are <b>multi-core</b>: several cores on one chip, each running its own tasks in parallel, like a kitchen with four chefs instead of one. A <b>co-processor</b> is a specialist helper that takes over particular jobs from the main CPU, such as a graphics processor, a maths co-processor, or the neural engine in a phone that speeds up AI tasks.</p>`,
  { w: 'bins', id: 'b1', title: 'Which bus carries it?', q: 'Bit has a pile of signals to deliver. Tap each one, then tap the bus it travels on.', bins: ['Address bus', 'Data bus', 'Control bus'], items: [
    ['“Memory location 0x3F2A, please”', 0, 'A location is being named, so it travels on the address bus.'], ['The number 42 being saved', 1, 'The value itself is the data.'], ['A “read” signal', 2, 'A command telling memory what to do: a control signal.'], ['A “write” signal', 2, 'Another command, so it rides the control bus.'], ['The instruction LOAD 7 coming back from RAM', 1, 'An instruction fetched from RAM is still data on the move.'], ['The clock tick that keeps everyone in time', 2, 'Timing signals keep everyone coordinated: control.'], ['The address of the next instruction', 0, 'It says where to look, not what is there: an address.']],
    why: 'Addresses go one way (CPU → memory) on the address bus, data and instructions move both ways on the data bus, and commands and timing go on the control bus.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Mira’s laptop has 2 cores; her friend’s gaming PC has 16. What question would you ask before deciding which one is “faster”? (Hint: does every program use all the cores?)' }
]);

CASE('A1.1.2', [
  story(`<p>Mira’s cousin Wei Ling edits 4K videos for her café’s social media. “My laptop renders in 40 minutes, but the new one with a big GPU takes 4!” Mira wonders: what could make <em>that</em> much difference?</p>`),
  `<p>A <span class="keyterm">graphics processing unit (GPU)</span> is a processor with <b>thousands of small, simple cores</b> designed to do the same calculation on lots of data at once. Drawing a game frame means working out the colour of ~8 million pixels, 60 times a second, and every pixel follows nearly the same recipe. A GPU is like a stadium full of painters, each colouring one tiny square at the same moment.</p>`,
  panels([
    ['🎮 Graphics rendering', 'Turning 3D models into 2D pixels: lighting, shading and textures for games, films and virtual reality.'],
    ['🧠 Machine learning', 'Training a neural network is mostly multiplying huge grids of numbers (matrices), which is perfect for thousands of cores.'],
    ['🔬 Science and simulation', 'Weather forecasts, protein folding and physics simulations split into millions of similar small calculations.']
  ]),
  world(`<p>Video editing apps use the GPU to apply filters and encode video; crypto miners used them to compute hashes; AI chatbots are trained on data centres packed with tens of thousands of GPUs.</p>`),
  { w: 'multi', id: 'q1', title: 'GPU-friendly jobs', q: 'Which of these jobs would gain the most from a GPU?', options: ['Applying a blur filter to every pixel of a photo', 'Training an image-recognition model', 'Typing an essay in a word processor', 'Rendering a 3D game at 120 frames per second', 'Checking whether one password matches', 'Simulating airflow over a car body'], answers: [0, 1, 3, 5],
    why: 'GPUs shine when the same operation repeats across huge amounts of data in parallel: pixels, matrices, simulation cells. A single password check or typing text is a small sequential job.' },
  { w: 'predict', id: 'p1', title: 'The pixel race', q: 'A 4K frame has about 8.3 million pixels, and every pixel needs the same small sum done to it. Racer 1 is a CPU with <b>8 fast cores</b>. Racer 2 is a GPU with <b>4,000 small cores</b>, each five times slower than a CPU core. Who colours the frame first?', options: ['The CPU: its cores are five times faster', 'It is roughly a tie', 'The GPU, about 10 times faster', 'The GPU, about 100 times faster'], answer: 3, test: 'Start the race',
    bars: [['CPU: 8 fast cores', 208, '208 ms'], ['GPU: 4,000 small cores', 2.1, '2 ms']],
    why: 'No pixel’s sum depends on any other pixel, so the work splits perfectly: 4,000 slow workers against 8 fast ones is 100 to 1. Hand the same GPU a job where every step needs the answer before it, and most of those 4,000 cores would sit idle.' },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'Name one app you use that probably relies on a GPU. What is it doing in parallel?' }
]);

CASE('A1.1.3', [
  story(`<p>Bit challenges Mira to a race: “Add up 10 numbers that each depend on the previous answer. Then colour 10,000 pixels.” Mira (the CPU) wins the first race easily. The GPU team (10,000 kids with crayons) obliterates her in the second. Why?</p>`),
  table(['', 'CPU 🧑‍🔬', 'GPU 🎨'], [
    ['Design philosophy', 'A few powerful, flexible cores. Great at <b>complex, varied, sequential</b> logic with lots of decisions.', 'Thousands of simple cores. Great at <b>the same simple task on huge amounts of data in parallel</b> (throughput).'],
    ['Typical use', 'Running the OS, apps, decision-heavy code, input/output', 'Graphics, video, machine learning, scientific simulation'],
    ['Core architecture', 'Few (2–64) complex cores, big caches, clever branch prediction', 'Hundreds to thousands of lightweight cores grouped in blocks'],
    ['Processing power', 'Fast on a single thread (low latency)', 'Massive total throughput on parallel work'],
    ['Memory access', 'Large caches to keep latency low for unpredictable access', 'Very high-bandwidth memory (e.g. GDDR/HBM) to stream data to all cores'],
    ['Power efficiency', 'Efficient for general tasks; uses less power when idle', 'Uses lots of power under load but is more energy-efficient <em>per parallel operation</em>']
  ]),
  clue('Working as a team', `<p>CPUs and GPUs cooperate. <b>Task division:</b> the CPU runs the game logic and decides what to draw; the GPU does the drawing. <b>Data sharing:</b> data is copied from RAM to the GPU’s own memory (or shared directly in unified-memory chips like phones). <b>Coordinating execution:</b> the CPU queues commands for the GPU and synchronizes, waiting for results only when it needs them.</p>`),
  { w: 'bins', id: 'b1', title: 'CPU or GPU?', bins: ['Best on the CPU', 'Best on the GPU'], items: [
    ['Deciding what an enemy character does next', 0, 'A chain of different decisions, one after another: a CPU job.'], ['Shading 2 million pixels', 1, 'The same small sum repeated millions of times: perfect for thousands of GPU cores.'], ['Running the operating system scheduler', 0, 'Juggling varied tasks with lots of branching is CPU territory.'], ['Multiplying two 4000×4000 matrices', 1, 'Huge grids of identical multiply-and-add steps can all run in parallel.'], ['Parsing a tricky JSON file', 0, 'Parsing means reading step by step and deciding as you go.'], ['Applying the same filter to every video frame', 1, 'One operation, copied across every pixel of every frame.']], why: 'CPU: a few brilliant all-rounders, great at varied step-by-step work. GPU: thousands of simple workers, great when everyone does the same thing at once.' },
  { w: 'quiz', id: 'q1', title: 'Spot the reason', q: 'Why is a GPU slower than a CPU for a long chain of “if this, then that” decisions?', options: ['Its many simple cores work best when they all do the same step', 'Its cores can do arithmetic but cannot compare two values at all', 'It was built for pictures, so it can only work on image data', 'It has too little memory of its own to hold a long chain of steps'], answer: 0,
    why: 'GPU cores run in lock-step groups. When different cores need different branches, many sit idle, so complex sequential logic suits a CPU better.', hints: [null, 'GPU cores can compare values and branch. The snag is what happens when different cores want different branches.', 'They began with images, but today they train AI and crunch science data too.', 'GPUs have their own fast memory. Look at how their cores work together instead.'] },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'A phone maker must choose between a bigger CPU or a bigger GPU for the same price. Which would you pick for a student who edits videos and plays games? Explain your trade-off.' }
]);

CASE('A1.1.4', [
  story(`<p>Mira is baking kueh lapis for Hari Raya. The recipe card is in her hand (instant), the ingredients are on the counter (quick), the pantry is down the hall (slower), and the supermarket is across town (very slow). “That’s the memory hierarchy!” says Bit.</p>`),
  fig(`<svg viewBox="0 0 640 260" role="img" aria-label="Memory pyramid from registers at top to RAM and ROM at bottom">
  ${[['Registers', 'inside the CPU · fastest · tiniest', 0, '#FF6B6B'], ['L1 cache', 'per core · ~1 ns', 1, '#F59E0B'], ['L2 cache', 'per core · a little slower', 2, '#FACC15'], ['L3 cache', 'shared by cores', 3, '#22C55E'], ['RAM (main memory)', 'gigabytes · volatile', 4, '#3A9BFF']].map(([n, d, i, c]) => `<polygon points="${320 - 50 - i * 55},${20 + i * 44} ${320 + 50 + i * 55},${20 + i * 44} ${320 + 105 + i * 55},${62 + i * 44} ${320 - 105 - i * 55},${62 + i * 44}" fill="${c}" opacity=".85"/><text x="320" y="${46 + i * 44}" text-anchor="middle" font-weight="900" fill="#fff">${n}</text><text x="${320 + 115 + i * 55}" y="${46 + i * 44}" font-size="12" fill="#4b4766">${d}</text>`).join('')}
  <text x="40" y="40" font-size="12" font-weight="800" fill="#c43c3c">↑ faster, smaller, pricier</text><text x="40" y="240" font-size="12" font-weight="800" fill="#1c6fd1">↓ bigger, slower, cheaper</text>
  </svg>`, 'The closer to the CPU, the faster and smaller the memory.'),
  terms([
    ['Registers', 'A handful of tiny slots inside the CPU holding what is being worked on this instant.'],
    ['Cache (L1, L2, L3)', 'Small, very fast memory (SRAM) near the cores that keeps copies of recently or frequently used data. L1 is smallest and fastest, L3 is larger and shared.'],
    ['RAM', 'Random-access memory: main memory holding running programs and their data. <b>Volatile</b>: everything vanishes when the power goes.'],
    ['ROM', 'Read-only memory: <b>non-volatile</b> memory holding firmware such as the boot instructions (BIOS/UEFI) that start the computer.']
  ]),
  clue('Cache hit or cache miss?', `<p>When the CPU needs data, it checks the cache first. Found it? That’s a <b>cache hit</b>: super quick. Not there? A <b>cache miss</b>: the CPU must fetch it from slower RAM (and keep a copy in cache for next time). Programs tend to reuse the same data and nearby data (<em>locality</em>), which is why caches work so well.</p>`),
  { w: 'cache', id: 's1', title: 'Experiment: how big should the cache be?', q: 'Mira’s music app keeps asking for the same few memory addresses. Drag the slider to try at least three cache sizes. What happens to the hit rate and waiting time?' },
  { w: 'quiz', id: 'q1', title: 'Power cut!', q: 'Mira’s PC loses power mid-essay. Which memory still has its contents when she switches back on?', options: ['ROM', 'RAM', 'L1 cache', 'Registers'], answer: 0,
    why: 'ROM is non-volatile, so its firmware survives a power cut. RAM, cache and registers are volatile. (That’s also why you save your essay to secondary storage!)', hints: { 1: 'RAM is volatile, it needs power to keep its contents.', 2: 'Cache is made of SRAM, which is volatile.', 3: 'Registers lose their contents too.' } },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Your brain has a “cache” too: things you remember instantly vs things you have to look up. How could you use the idea of locality to study more effectively?' }
]);

CASE('A1.1.5', [
  story(`<p>Bit hands Mira a tiny program written on cards: <code>LOAD 5</code>, <code>ADD 6</code>, <code>STORE 7</code>, <code>HALT</code>. “Every program you’ve ever run, from games to group chats, boils down to a CPU doing three moves over and over: <b>fetch, decode, execute</b>. Let’s play it in slow motion.”</p>`),
  `<p>In the <b>von Neumann</b> design, instructions and data live together in memory. The CPU repeats this cycle billions of times a second:</p>
  <ol><li><b>Fetch:</b> the address in the PC is copied to the MAR and sent along the address bus. Memory returns the instruction along the data bus into the MDR, which is copied into the IR. The PC is incremented.</li>
  <li><b>Decode:</b> the control unit works out what the instruction means: the operation (opcode) and what it acts on (operand).</li>
  <li><b>Execute:</b> the instruction is carried out: data might be loaded, the ALU might calculate, or a result might be written back to memory.</li></ol>`,
  { w: 'fde', id: 's1', title: 'Run a program on a CPU, one micro-step at a time', q: 'Step through until the program HALTs. Watch which registers light up and which buses are used. What will be stored at address 7?' },
  { w: 'order', id: 'o1', title: 'Rebuild the fetch stage', q: 'Bit dropped the fetch-stage cards. Put them back in order.', items: [
    'The address in the PC is copied into the MAR', 'The address is sent along the address bus and the control unit sends a read signal', 'The instruction at that address travels along the data bus into the MDR', 'The instruction is copied from the MDR to the IR', 'The PC is incremented to point at the next instruction', 'The control unit decodes the instruction in the IR'], why: 'Follow the address out and the instruction back: PC to MAR, out to memory, back into the MDR, across to the IR. The PC steps on, and only then does decoding begin.' },
  { w: 'fill', id: 'f1', title: 'Predict the memory', q: 'After running the program in the simulator, memory address 5 holds 12, address 6 holds 30.', blanks: [['Value in the accumulator after ADD 6', '42', 'numeric'], ['Value stored at address 7 at the end', '42', 'numeric']], why: 'LOAD 5 puts 12 in the accumulator, ADD 6 adds 30 to make 42, and STORE 7 writes 42 into address 7.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Explain the fetch, decode, execute cycle to a 10-year-old using an analogy (a recipe, a vending machine, a librarian…). Write your explanation here.' }
]);

CASE('A1.1.6', [
  story(`<p>The school canteen has one queue: order, pay, collect drink, collect food. Each person does all four steps before the next starts, so lunch takes forever. Mira suggests: “While I’m paying, the next person can order!” That’s <b>pipelining</b>.</p>`),
  `<p><span class="keyterm">Pipelining</span> overlaps the stages of different instructions. While instruction 1 is being executed, instruction 2 is being decoded and instruction 3 fetched. Each instruction still takes the same time, but <b>more instructions finish per clock cycle</b> (higher throughput). Typical stages are fetch, decode, execute and write-back.</p>`,
  { w: 'pipeline', id: 's1', title: 'See the speed-up', q: 'Compare 5 instructions with and without a pipeline. Count the clock cycles.' },
  `<p><b>Multi-core + pipelining:</b> in a multi-core processor, <em>each core has its own pipeline</em>. Cores work independently and in parallel on different threads or processes, and within each core the pipeline keeps every stage busy. Together they multiply throughput: 4 cores × a pipeline finishing ~1 instruction per cycle ≈ 4 instructions per cycle.</p>`,
  clue('When pipelines stall', `<p>Pipelines work best when the next instruction is predictable. A branch (an <code>if</code>) might mean the instructions already fetched are the wrong ones, so they are thrown away and the pipeline refills. An instruction that needs the result of the one before it may also have to wait. Cores sharing memory also need coordination so they don’t trip over each other’s data.</p>`),
  { w: 'fill', id: 'f1', title: 'Count the cycles', q: 'A 4-stage pipeline processes 10 instructions (no stalls).', blanks: [['Cycles without pipelining', '40', 'numeric'], ['Cycles with pipelining', '13', 'numeric']], why: 'Without a pipeline: 4 × 10 = 40 cycles. With one: the first instruction takes 4 cycles, then one more finishes each cycle: 4 + (10 − 1) = 13.', hint: 'With pipelining: stages + (instructions − 1).' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Where else in daily life do you see pipelining (laundry, car factories, group projects)? What causes a “stall” there?' }
]);

CASE('A1.1.7', [
  story(`<p>Mira’s photos, game saves and notes need somewhere to live when the power is off. Bit pulls out a treasure chest of storage devices: a spinning disk, a slim chip, a shiny disc, a USB stick and a tiny memory card. “Which one would you trust with your photos?”</p>`),
  `<p><span class="keyterm">Secondary storage</span> is non-volatile: it keeps data without power. It is much bigger and cheaper per gigabyte than RAM, but slower.</p>`,
  table(['Type', 'How it works', 'Good at', 'Watch out'], [
    ['<b>HDD</b> (hard disk drive), internal', 'Magnetic platters spin; a read/write head moves over them', 'Huge capacity, cheap per GB', 'Slower, moving parts can break if dropped'],
    ['<b>SSD</b> (solid state drive), internal', 'Flash memory chips, no moving parts', 'Very fast, silent, shock-resistant, low power', 'More expensive per GB; limited write cycles'],
    ['<b>eMMC</b>', 'Flash memory soldered onto the motherboard', 'Cheap, small: budget laptops, phones, tablets', 'Slower than SSDs; can’t be upgraded'],
    ['<b>External HDD/SSD</b>', 'Same tech in a portable case, via USB/Thunderbolt', 'Backups, moving big files', 'Can be lost or stolen'],
    ['<b>Optical</b> (CD, DVD, Blu-ray)', 'A laser reads pits and lands on a disc', 'Cheap distribution, archives', 'Low capacity, scratches, fading use'],
    ['<b>Flash drive</b> (USB stick)', 'Flash memory', 'Tiny and portable', 'Easy to lose, malware risk'],
    ['<b>Memory card</b> (SD, microSD)', 'Flash memory', 'Cameras, drones, phones, consoles', 'Small, fragile, easy to lose'],
    ['<b>NAS</b> (network attached storage)', 'A storage box on the network that many devices share', 'Family or office file sharing, backups', 'Needs a network; set-up and security']
  ]),
  { w: 'design', id: 'd1', title: 'Kit out the film club', q: 'The school film club has <b>$400</b> to spend on storage. Cover all four needs without overspending. Tap a part to add it, tap again to take it out.', budget: 400,
    needs: [['fast', 'Edit 4K video on the club laptop without stutter'], ['cam', 'Record on two cameras at once'], ['archive', 'Keep 8 TB of finished films for years'], ['share', 'Let all 12 members reach the footage from their own laptops']],
    parts: [
      ['Internal SSD, 1 TB', 90, ['fast'], 'Flash memory with no moving parts: very fast, and pricey per gigabyte.'],
      ['Second-hand internal HDD, 1 TB', 30, [], 'A spinning disk is fine for keeping files, and too slow for smooth 4K editing.'],
      ['Two memory cards, 128 GB each', 40, ['cam'], 'Tiny, tough flash storage made for cameras.'],
      ['External HDD, 8 TB', 150, ['archive'], 'The cheapest way to buy capacity. It is slow, and a single drive, so anything precious wants a second copy.'],
      ['Eight SSDs for the archive', 720, ['archive'], 'Fast, yes. But SSD prices for films nobody opens is money burnt.'],
      ['NAS with 8 TB of disks inside', 260, ['archive', 'share'], 'Network-attached storage: a small file server that every laptop on the network can reach.'],
      ['Small NAS box (add your own drive)', 110, ['share'], 'Plug a drive into it and the whole club can see the same files.'],
      ['Twelve USB sticks', 60, [], 'Passing sticks around ends in twelve different versions of the film.']
    ],
    why: 'Fast flash where speed matters, cheap spinning disks where capacity matters, and a NAS when many people need the same files. No single device is best at everything, which is why real systems mix them.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Mira finds a USB stick in the library labelled “Exam answers”. What should she do, and why is plugging in unknown storage risky?' }
]);

CASE('A1.1.8', [
  story(`<p>Mira wants to send 200 holiday photos to her grandma in Penang, but the file is too big for chat. Bit grins: “Time to pack the suitcase smartly. Roll the clothes, squash the air out, or leave a few things behind.”</p>`),
  `<p><span class="keyterm">Compression</span> reduces the number of bits needed to store or send data, so files take less storage space and transfer faster.</p>`,
  panels([
    ['📦 Lossless', '<p>Shrinks the file <b>without losing anything</b>: decompression gives back the exact original. Essential for text, code, spreadsheets and medical images. Examples: ZIP, PNG, FLAC.</p>'],
    ['🎞️ Lossy', '<p>Permanently <b>throws away detail</b> people are unlikely to notice, for much bigger savings. Great for photos, music and video. Examples: JPEG, MP3, MP4/H.264.</p>']
  ]),
  clue('Run-length encoding (RLE)', `<p>A lossless method that replaces runs of repeated values with a count and the value. <code>WWWWWWBBB</code> becomes <code>6W3B</code>. Brilliant for images with big areas of flat colour, useless for data with little repetition.</p>`),
  { w: 'rle', id: 's1', title: 'When does RLE help, and when does it backfire?', q: 'Type strings and watch the size change. Mission: find one string that shrinks <em>and</em> one that grows.' },
  clue('Transform coding', `<p>A lossy method used in JPEG, MP3 and video. Data is <b>transformed</b> into a different form (for images, into frequencies: smooth areas vs fine detail). The small, high-frequency details our eyes and ears barely notice are then rounded off or discarded. Higher compression = more detail thrown away = blockier images or tinny sound.</p>`),
  { w: 'bins', id: 'b1', title: 'Lossless or lossy?', bins: ['Must be lossless', 'Lossy is fine'], items: [['Your Python source code', 0, 'One changed character could break the program.'], ['A Spotify song stream', 1, 'Your ears won’t miss the detail that gets thrown away.'], ['A bank transaction file', 0, 'Every digit must come back exactly as it went in.'], ['A TikTok video', 1, 'A little lost detail is a fair trade for smooth streaming.'], ['An X-ray for a doctor’s diagnosis', 0, 'A blurred-away detail could be the very thing the doctor needs to see.'], ['Profile photos on a website', 1, 'Small files load fast, and nobody zooms in that far.']],
    why: 'If losing even one bit could change the meaning (code, numbers, medical detail), use lossless. For media consumed by human eyes and ears, lossy saves far more space.' },
  { w: 'fill', id: 'f1', title: 'Decode the RLE', q: 'Bit sent you a compressed message.', blanks: [['Decompress <code>3A2B4C</code>', 'AAABBCCCC'], ['Compress <code>XXXXXYYZ</code>', '5X2Y1Z']], caseSensitive: true, why: 'Run-length encoding swaps each run for a count and a symbol. Notice 1Z: a run of one actually gets longer, so RLE only pays off when the data has long runs.' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Grandma has a slow internet connection. How would you balance image quality and file size when you send her photos?' }
]);

CASE('A1.1.9', [
  story(`<p>Mira’s robotics club wants an app to track their competition scores. Do they buy servers? Rent them? Or just use an app someone else runs? Bit explains with pizza: <b>make it at home</b> (own everything), <b>take-and-bake</b>, <b>delivery</b>, or <b>dine out</b>.</p>`),
  `<p><span class="keyterm">Cloud computing</span> delivers computing resources over the internet on demand, so you pay for what you use instead of owning all the hardware. The three main service models differ in <b>how much the provider manages for you</b>:</p>`,
  table(['Model', 'You manage', 'Provider manages', 'Examples', 'Who uses it'], [
    ['<b>IaaS</b> Infrastructure as a service', 'OS, runtime, apps, data', 'Physical servers, storage, networking, virtualization', 'AWS EC2, Google Compute Engine, Azure VMs', 'IT teams wanting full control'],
    ['<b>PaaS</b> Platform as a service', 'Your app code and data', 'Everything underneath: servers, OS, runtime, scaling', 'Google App Engine, Heroku, Firebase, AWS Elastic Beanstalk', 'Developers who just want to deploy'],
    ['<b>SaaS</b> Software as a service', 'Just your data and settings', 'The whole application', 'Gmail, Google Docs, Canva, Zoom, Microsoft 365', 'Everyday users']
  ]),
  { w: 'bins', id: 'b1', title: 'Which cloud model?', bins: ['SaaS', 'PaaS', 'IaaS'], items: [
    ['A teacher using Google Classroom', 0, 'Ready-made software used through a browser.'], ['A startup renting virtual machines and installing its own database', 2, 'They rent the raw machines and manage everything on top themselves.'], ['A student deploying a Flask web app without touching servers', 1, 'They bring the code, and the platform takes care of the servers.'], ['A company running Zoom for meetings', 0, 'Finished software, delivered as a service.'], ['A game studio renting GPUs by the hour to train AI', 2, 'Raw computing power, rented by the hour.'], ['A developer using Firebase for app login and data', 1, 'Ready-made building blocks for developers, with no servers to run.']], why: 'SaaS: just use it. PaaS: just bring your code. IaaS: rent the hardware and build the rest yourself.' },
  { w: 'quiz', id: 'q1', title: 'The club’s choice', q: 'The robotics club has no IT staff, a tiny budget, and needs a score tracker this week. Best option?', options: ['SaaS: use an existing spreadsheet or form tool', 'IaaS: rent virtual servers and set everything up', 'Buy their own server', 'PaaS: write and deploy a custom app'], answer: 0,
    why: 'With no IT staff and no time, SaaS gets them going immediately. PaaS would suit them later if they want a custom app; IaaS needs the most technical work.', hints: [null, 'Renting servers means installing and securing everything yourself. Who in the club would do that?', 'Buying hardware costs the most and needs the most looking after.', 'Writing a custom app takes time and skill. They need this by the end of the week.'] },
  { w: 'debate', id: 'd1', title: 'Own it or rent it?', claim: 'The robotics club should run its score tracker on its own server in the lab, not in the cloud.',
    pro: [['Full control', 'The club decides exactly how the machine is set up, what runs on it and where the data lives.'], ['No monthly bill', 'Once the machine is bought there is no subscription. (There is still electricity, repairs and somebody’s time.)'], ['Works without the internet', 'If the school’s connection drops, a server in the lab still answers the laptops beside it.']],
    con: [['Somebody has to look after it', 'Updates, backups and security fixes become the club’s job, and the club has no IT staff.'], ['The cost comes first', 'A server must be paid for before the first score is saved. A cloud service can start today, often free at this size.'], ['Hard to grow', 'If forty schools join the competition, one lab PC cannot stretch. Cloud services scale up when asked.'], ['Reachable from anywhere', 'Parents and other schools can check scores from home with a cloud app. Opening a lab server to the internet takes skill, and mistakes are risky.']],
    verdict: 'For a club with no IT staff, a tiny budget and a deadline this week, a ready-made cloud app (SaaS) is hard to beat. Owning the server starts to make sense when you need control, have people to run it, or cannot count on a connection. The trade is always control against convenience.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'What are the risks of putting your school’s data in someone else’s cloud (privacy, cost, internet outages)? Consider the view of a student, a parent and the IT department.' }
]);

/* ===================== A1.2 Data representation and computer logic ===================== */
CASE('A1.2.1', [
  story(`<p>Mira finds a strange note taped to the workshop door: <code>01001000 01001001</code>. Then another: <code>#FF6B6B</code>. Bit beeps excitedly: “Secret codes! Computers only understand two states, on and off. Learn to read them and you can read anything.”</p>`),
  `<p>Computers store everything as <span class="keyterm">binary</span> (base 2), using only 0s and 1s, because a transistor is either off or on. In denary (base 10) each place is worth 10× the one to its right; in binary each place is worth <b>2×</b>:</p>`,
  table(['128', '64', '32', '16', '8', '4', '2', '1'], [['0', '1', '0', '0', '1', '0', '0', '0']], 'center'),
  `<p>So <code>01001000</code> = 64 + 8 = <b>72</b>. A single 0 or 1 is a <b>bit</b>; 8 bits make a <b>byte</b>; 4 bits are a <b>nibble</b>.</p>`,
  { w: 'binary', id: 's1', title: 'Bit lab: make the numbers', q: 'Tap bits to switch them on and off. Complete Bit’s missions!', targets: [5, 13, 72, 128, 200, 255] },
  clue('Denary to binary: the subtraction trick', `<p>To convert 45: find the biggest place value that fits (32), subtract it (13 left), then 8 (5 left), 4 (1 left), 1 (0 left). Put a 1 under 32, 8, 4, 1: <code>00101101</code>. Or keep dividing by 2 and read the remainders bottom-up.</p>`),
  `<h3>Hexadecimal: binary’s shorthand</h3><p><span class="keyterm">Hexadecimal</span> (base 16) uses digits 0–9 then A–F (A = 10 … F = 15). One hex digit stands for exactly 4 bits, so long binary strings become short and readable. Programmers use hex for colours (<code>#FF6B6B</code>), memory addresses and MAC addresses.</p>`,
  table(['Binary', '1111', '0110', '1011'], [['Hex', 'F', '6', 'B'], ['Denary', '15', '6', '11']], 'center'),
  `<p>To convert binary to hex, split into nibbles from the right and convert each one: <code>1010 1111</code> → <code>A F</code>. To convert hex to denary, multiply each digit by its place value (16s and 1s): <code>2F</code> = 2×16 + 15 = 47.</p>`,
  { w: 'fill', id: 'f1', title: 'Crack the codes', q: 'Convert these. (Use the bit lab above if you want to check!)', blanks: [['Binary 10110 → denary', '22', 'numeric'], ['Denary 99 → 8-bit binary', '01100011'], ['Hex 2F → denary', '47', 'numeric'], ['Binary 1101 1110 → hex', 'DE'], ['Denary 200 → hex', 'C8'], ['Hex 3A → 8-bit binary', '00111010']], hint: 'For hex, work one nibble (4 bits) at a time.', why: 'Binary place values double (1, 2, 4, 8, 16…). Each hex digit stands for exactly four bits, which is why programmers love hex.' },
  { w: 'quiz', id: 'q1', title: 'Colour detective', q: 'A web colour is written <code>#00FF00</code> (red, green, blue, one byte each). What colour is it?', options: ['Pure green', 'Pure red', 'White', 'Black'], answer: 0, why: '00 red, FF (255, maximum) green, 00 blue: pure bright green.', hints: [null, 'Red is the first pair, and it’s 00.', 'White needs all three at full strength: FF FF FF.', 'Black is all zeros: 00 00 00. Here the middle pair is at maximum.'] },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Which conversion felt hardest? Write down the exact step where you got stuck. That’s where your next practice should start.' }
]);

CASE('A1.2.2', [
  story(`<p>Mira sends Bit a selfie, a voice note, a video and the message “hi 👋”. Bit replies: “Funny. To me, all four look exactly the same: just a very long line of 0s and 1s. The trick is agreeing how to read them.”</p>`),
  panels([
    ['🔢 Integers', '<p>Stored directly as binary place values. With <i>n</i> bits you can store 2<sup>n</sup> different values: 8 bits → 0 to 255.</p>'],
    ['🔤 Characters and strings', '<p>Each character gets a number from a <b>character set</b>. <b>ASCII</b> uses 7 bits (128 characters, English only; ‘A’ = 65). <b>Unicode</b> covers every language and emoji, encoded as <b>UTF-8</b> using 1 to 4 bytes per character. A string is a sequence of character codes.</p>'],
    ['🖼️ Images', '<p>A grid of <b>pixels</b>. Each pixel’s colour is a binary number. <b>Colour depth</b> = bits per pixel (24-bit = 16.7 million colours). <b>Resolution</b> = width × height in pixels. Size ≈ width × height × colour depth. Metadata (dimensions, camera, date) is stored too.</p>']
  ]),
  { w: 'pixels', id: 's1', title: 'Draw with numbers', q: 'Paint a tiny 8×8 icon. Watch the binary underneath. Then switch to 2-bit colour: what happens to the file size?' },
  panels([
    ['🔊 Audio', '<p>Sound waves are <b>sampled</b>: the wave’s height is measured thousands of times per second (<b>sample rate</b>, e.g. 44,100 Hz) and each measurement is stored with a number of bits (<b>bit depth</b>, e.g. 16). More samples and more bits = better quality = bigger file.</p>'],
    ['🎬 Video', '<p>A sequence of images (<b>frames</b>) shown quickly, e.g. 30 frames per second, plus an audio track. Raw video is enormous, which is why it is almost always compressed.</p>']
  ]),
  { w: 'fill', id: 'f1', title: 'Size it up', q: 'Work out these sizes (no compression).', blanks: [['An 8×8 image with 1-bit colour depth, in bits', '64', 'numeric'], ['A 100×100 image with 24-bit colour, in bytes', '30000', 'numeric'], ['How many different values can 10 bits store?', '1024', 'numeric'], ['ASCII code of ‘C’ (if ‘A’ is 65)', '67', 'numeric']], why: 'Image size = width × height × bits per pixel. 100 × 100 × 24 = 240,000 bits = 30,000 bytes. n bits store 2ⁿ values. Letters are consecutive: A 65, B 66, C 67.' },
  { w: 'code', id: 'c1', title: 'Peek at the encoding', q: 'Run this to see the numbers hiding behind text. Then try your own name, or an emoji!',
    py: `message = "Hi 👋"\nfor ch in message:\n    code = ord(ch)                    # the Unicode code point\n    utf8 = ch.encode("utf-8")         # the bytes actually stored\n    print(ch, code, bin(code), "bytes in UTF-8:", len(utf8))`,
    java: `public class Main {\n    public static void main(String[] args) throws Exception {\n        String message = "Hi 👋";\n        int i = 0;\n        while (i < message.length()) {\n            int code = message.codePointAt(i);                 // the Unicode code point\n            String symbol = new String(Character.toChars(code));\n            int bytes = symbol.getBytes("UTF-8").length;       // the bytes actually stored\n            System.out.println(symbol + " " + code + " 0b" + Integer.toBinaryString(code) + " bytes in UTF-8: " + bytes);\n            i = i + Character.charCount(code);                 // an emoji takes up two places in a Java String\n        }\n    }\n}`,
    after: `<p>Try A, é, 中 and 👋: they need 1, 2, 3 and 4 bytes. Then try 👩‍💻. It looks like one symbol, but it is three code points joined together: a woman, an invisible joiner and a laptop.</p>` },
  clue('Why it matters for storage and retrieval', `<p>The encoding is a contract. The same bytes read with the wrong encoding become gibberish (ever seen “Ã©” instead of “é”?). Choosing encodings also affects size: more colour depth, a higher sample rate or bigger character sets all mean more bits to store and transmit, and more time to read back.</p>`),
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'ASCII only covered English. Why was Unicode important for people around the world? Whose languages might early computers have left out?' }
]);

CASE('A1.2.3', [
  story(`<p>The school’s new smart lab door opens only if a student taps a valid card <b>AND</b> the time is before 6 pm, <b>OR</b> if a teacher overrides. Mira realizes: this rule could be built from tiny electronic decision-makers called <b>logic gates</b>.</p>`),
  `<p>A <span class="keyterm">logic gate</span> is a tiny circuit (made of transistors) that takes one or more binary inputs and produces one binary output according to a rule. Gates are the building blocks of everything a CPU does: deciding (comparisons), calculating (adders in the ALU) and remembering (flip-flops in registers and memory).</p>`,
  table(['Gate', 'Boolean form', 'Output is 1 when…'], [
    ['AND', 'A · B', 'both inputs are 1'], ['OR', 'A + B', 'at least one input is 1'], ['NOT', 'Ā (NOT A)', 'the input is 0 (it flips the input)'],
    ['NAND', 'NOT (A · B)', 'NOT both 1 (the opposite of AND)'], ['NOR', 'NOT (A + B)', 'both inputs are 0 (the opposite of OR)'], ['XOR', 'A ⊕ B', 'the inputs are different'], ['XNOR', 'NOT (A ⊕ B)', 'the inputs are the same']
  ]),
  { w: 'gates', id: 's1', title: 'Gate playground', q: 'Pick a gate, flip its inputs and watch the bulb. Test at least four gates.' },
  world(`<p>XOR gates add bits in the ALU (1 + 1 = 0, carry 1). AND gates mask bits in network subnetting. NAND gates are “universal”: any circuit can be built from NANDs alone, which is why flash memory (NAND flash) is named after them.</p>`),
  { w: 'match', id: 'm1', title: 'Which gate fits the story?', pairs: [
    ['The car beeps if the door is open AND the engine is on', 'AND'], ['A light that switches on if either of two motion sensors fires', 'OR'], ['A hallway light controlled by two switches that flip it', 'XOR'], ['An alarm that sounds when the window is NOT locked', 'NOT'], ['A “match” LED: lights when two bits are equal', 'XNOR']], why: 'AND needs both, OR needs at least one, XOR needs exactly one, NOT flips, and XNOR lights up when the inputs match.' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Find a rule in your daily life that uses AND, OR or NOT (a game rule, a school policy, an app setting). Write it in Boolean form.' }
]);

CASE('A1.2.4', [
  story(`<p>The smart greenhouse at school should switch on the sprinkler (Q) when the soil is dry (D) <b>and</b> it is not raining (R), <b>or</b> when the manual button (M) is pressed. Mira needs to be sure it works for <em>every</em> situation before plants die or the floor floods. Her tool: a <b>truth table</b>.</p>`),
  `<p>A <span class="keyterm">truth table</span> lists every possible combination of inputs and the output for each. With <i>n</i> inputs there are 2<sup>n</sup> rows. Count in binary down the rows so you never miss a case: 000, 001, 010 …</p>`,
  { w: 'truth', id: 's1', title: 'Build the greenhouse logic', q: 'Write the sprinkler rule using D, R and M. Check the table: is the sprinkler on in exactly the right rows?', vars: ['D', 'R', 'M'], target: '(D AND NOT R) OR M', start: '', why: 'Q = (D AND NOT R) OR M. The sprinkler runs whenever M is pressed, or when the soil is dry and it isn’t raining.' },
  clue('Simplifying with Karnaugh maps', `<p>A <b>Karnaugh map (K-map)</b> rearranges a truth table into a grid where neighbouring cells differ by only one input (Gray code order). Circle groups of adjacent 1s in sizes 1, 2, 4 or 8 (groups can wrap around edges). Each group becomes one simple term; any input that changes inside a group is dropped. Fewer gates = cheaper, faster, cooler circuits.</p>`),
  { w: 'truth', id: 's2', title: 'Shrink it!', q: 'This expression works but is long-winded: <code>(A AND B AND NOT C) OR (A AND B AND C) OR (A AND NOT B AND C)</code>. Look at the K-map and find an equivalent expression with as few characters as possible.', vars: ['A', 'B', 'C'], target: '(A AND B AND NOT C) OR (A AND B AND C) OR (A AND NOT B AND C)', maxLen: 18, why: 'The K-map shows two groups: A·B and A·C. So Q = A AND (B OR C), or (A AND B) OR (A AND C).' },
  { w: 'quiz', id: 'q1', title: 'Row count', q: 'A security system has 5 sensors. How many rows does its full truth table need?', options: ['32', '10', '25', '16'], answer: 0, why: 'Each input doubles the combinations: 2⁵ = 32.', hints: [null, 'That’s 5 × 2. But each new sensor doubles the rows instead of adding two.', 'That’s 5². The rule is 2 to the power of the number of inputs.', 'Close! 16 rows covers 4 inputs. One more sensor doubles it again.'] },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Engineers who skip rows of a truth table can build systems that fail in rare situations. Why is testing every case an ethical responsibility for safety systems?' }
]);

CASE('A1.2.5', [
  story(`<p>Bit spreads blueprints across the floor: drawings full of D-shapes, triangles and little circles. “These are <b>logic diagrams</b>. Engineers draw them before they build real circuits. Want to read one, then design your own?”</p>`),
  fig(`<svg viewBox="0 0 640 190" role="img" aria-label="Standard gate symbols">
  <g stroke="#24213a" stroke-width="3" fill="#fff">
  <path d="M20 20 H50 A30 30 0 0 1 50 80 H20 Z"/><path d="M110 20 Q125 50 110 80 Q160 80 180 50 Q160 20 110 20 Z"/><path d="M230 25 L280 50 L230 75 Z"/><circle cx="286" cy="50" r="6"/>
  <path d="M330 20 H360 A30 30 0 0 1 360 80 H330 Z"/><circle cx="396" cy="50" r="6"/><path d="M430 20 Q445 50 430 80 Q480 80 500 50 Q480 20 430 20 Z"/><circle cx="506" cy="50" r="6"/>
  <path d="M545 20 Q560 50 545 80 Q595 80 615 50 Q595 20 545 20 Z"/><path d="M537 20 Q552 50 537 80" fill="none"/></g>
  <g font-weight="900" text-anchor="middle" font-size="14"><text x="45" y="110">AND</text><text x="145" y="110">OR</text><text x="255" y="110">NOT</text><text x="360" y="110">NAND</text><text x="465" y="110">NOR</text><text x="580" y="110">XOR</text></g>
  <text x="320" y="150" text-anchor="middle" font-size="13" fill="#4b4766">A small circle (“bubble”) on the output means NOT. XNOR is an XOR with a bubble.</text>
  </svg>`, 'Standard gate symbols.'),
  `<p>To work out a diagram’s output, <b>process it left to right</b>: label each intermediate wire, work out its value for each input row, then feed it to the next gate. Combining gates lets you build anything, from a half adder (XOR for the sum, AND for the carry) to a whole CPU.</p>`,
  clue('Boolean algebra rules for simplifying', table(['Rule', 'AND form', 'OR form'], [
    ['Identity', 'A · 1 = A', 'A + 0 = A'], ['Null', 'A · 0 = 0', 'A + 1 = 1'], ['Idempotent', 'A · A = A', 'A + A = A'], ['Inverse', 'A · Ā = 0', 'A + Ā = 1'],
    ['Commutative', 'A · B = B · A', 'A + B = B + A'], ['Distributive', 'A · (B + C) = A·B + A·C', 'A + B·C = (A + B)(A + C)'], ['Absorption', 'A · (A + B) = A', 'A + A·B = A'],
    ['De Morgan', 'NOT(A · B) = Ā + B̄', 'NOT(A + B) = Ā · B̄'], ['Double negation', 'NOT(NOT A) = A', '']
  ])),
  { w: 'truth', id: 's1', title: 'Half adder', q: 'A half adder adds two bits A and B. Its <b>sum</b> bit is 1 when exactly one input is 1. Write the expression for the sum.', vars: ['A', 'B'], target: 'A XOR B', why: 'Sum = A XOR B (and the carry is A AND B). Chain these and you get an adder that can add whole numbers!' },
  { w: 'truth', id: 's2', title: 'De Morgan’s surprise', q: 'Prove De Morgan’s law: type an expression using only NOT and OR that behaves exactly like <code>NOT (A AND B)</code>.', vars: ['A', 'B'], target: 'NOT (A AND B)', why: 'NOT(A AND B) = NOT A OR NOT B. “Break the bar, change the sign.”' },
  { w: 'fill', id: 'f1', title: 'Simplify by algebra', q: 'Use the rules to simplify:', blanks: [['A + A·B', 'A'], ['A · (A + B)', 'A'], ['A · NOT A', '0'], ['(A + 0) · 1', 'A']], why: 'Absorption gives A in the first two cases; inverse gives 0; identity gives A.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Diagrams, Boolean expressions and truth tables are three languages for the same idea. Which one makes most sense to you, and why?' }
]);

/* ===================== A1.3 Operating systems and control systems ===================== */
CASE('A1.3.1', [
  story(`<p>Mira opens her laptop: music plays, Wi-Fi connects, her mouse moves, five apps run at once and nobody crashes into anybody. “Who is organizing all of this?” Bit points backstage: the <b>operating system</b>, the stage manager nobody notices until something goes wrong.</p>`),
  `<p>An <span class="keyterm">operating system (OS)</span> is the software layer between the hardware and everything else. It <b>abstracts hardware complexity</b>: an app just says “save this file” or “draw this window” and the OS deals with the specific disk, screen and drivers. It also <b>manages resources</b>: CPU time, memory, storage and devices, sharing them fairly and safely between programs and users.</p>`,
  fig(`<svg viewBox="0 0 560 230" role="img" aria-label="Layers: user, applications, operating system, hardware">${[['👩 User', '#FEF0D2'], ['📱 Applications (browser, games, editor)', '#FCE1EF'], ['⚙️ Operating system (Windows, macOS, Linux, Android, iOS)', '#FFE3E3'], ['🔩 Hardware (CPU, memory, storage, devices)', '#DDEEFF']].map(([t, c], i) => `<rect x="${20 + i * 20}" y="${15 + i * 52}" width="${520 - i * 40}" height="44" rx="12" fill="${c}" stroke="#24213a" stroke-width="2"/><text x="280" y="${43 + i * 52}" text-anchor="middle" font-weight="800">${t}</text>`).join('')}</svg>`, 'The OS sits between applications and hardware.'),
  { w: 'multi', id: 'q1', title: 'What does the OS hide from apps?', q: 'Which details does the OS abstract away so app developers don’t need to worry about them?', options: ['Which brand of SSD the file is saved on', 'How the printer driver talks to the printer', 'Which physical RAM chips hold the program', 'What the user wants to write in their essay', 'Which Wi-Fi chip is installed', 'The design of the app’s buttons'], answers: [0, 1, 2, 4], why: 'The OS hides hardware specifics (storage devices, drivers, physical memory, network chips). The content and design of an app are the app’s job.' },
  { w: 'predict', id: 'p1', title: 'How busy is a quiet laptop?', q: 'Mira closes everything except her music player and one browser tab, then opens the operating system’s task manager to count the processes that are running. What will she find?', options: ['2: the music player and the browser', 'About 10', 'Well over 100'], answer: 2, test: 'Open the task manager',
    bars: [['Apps Mira can see', 2, '2'], ['Processes the OS is juggling', 150, '150 or more']],
    result: '<p>The list scrolls on and on: the clock keeper, the Wi-Fi manager, the part that watches for USB sticks, the update checker, the search indexer, the helpers behind that one browser tab… The exact number changes from machine to machine and minute to minute, but on an ordinary laptop it runs well past a hundred.</p>',
    why: 'Most of an operating system’s work is invisible. Background processes look after memory, files, devices, the network and security, and the OS schedules every one of them, plus your two apps, on a handful of cores.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Think of a time your computer or phone slowed down or crashed. Which resource do you think the OS was struggling to manage?' }
]);

CASE('A1.3.2', [
  story(`<p>Bit gives Mira a clipboard and a backstage pass: “Shadow the OS for a day.” By lunchtime Mira has juggled memory, files, printers, passwords and a virtual machine. Exhausting!</p>`),
  `<p>A <b>process</b> is a program that is running: its code plus its current state (registers, memory, open files). The OS keeps the system working and secure through many functions:</p>`,
  { w: 'cards', id: 'c1', title: 'A day in the life of an OS', q: 'Tap each card to reveal what the OS does.', cards: [
    ['🧠 Memory management', 'Gives each process its own memory space, keeps processes from overwriting each other, and uses virtual memory (paging to disk) when RAM runs low.'],
    ['🗂️ File systems', 'Organizes data into files and folders, tracks where they live on storage, and controls who can read or write them.'],
    ['🖨️ Device management', 'Uses drivers to talk to printers, keyboards, cameras and disks, and queues requests to them.'],
    ['⏱️ Scheduling', 'Decides which process uses the CPU and for how long.'],
    ['🔒 Security', 'Logins, user permissions, access control, and isolating processes so a buggy or malicious app can’t take over.'],
    ['🧾 Accounting', 'Tracks how much CPU time, memory and storage each user or process uses (handy for billing and spotting problems).'],
    ['🪟 Graphical user interface', 'Windows, icons, menus and pointers that let people interact without typing commands.'],
    ['🧩 Virtualization', 'Lets one physical machine run several virtual machines, each believing it has its own hardware.'],
    ['🌐 Networking', 'Manages network connections and protocols so apps can send and receive data.']] },
  { w: 'bins', id: 'b1', title: 'Which OS function is at work?', bins: ['Memory management', 'File system', 'Device management', 'Security', 'Virtualization'], items: [
    ['A game can’t read your banking app’s memory', 0, 'Each process gets its own protected slice of memory.'], ['Your essay is found in Documents/IBCS', 1, 'Folders and file names are the file system’s job.'], ['Two print jobs wait their turn', 2, 'The OS queues up requests for a shared device.'], ['A guest account can’t install software', 3, 'Permissions decide what each account may do.'], ['A Mac runs Windows inside a window', 4, 'One machine pretending to be another.'], ['Unused parts of a program are moved to disk when RAM is full', 0, 'Shuffling data between RAM and disk is virtual memory, part of memory management.'], ['A new webcam works after a driver installs', 2, 'Drivers let the OS talk to hardware.']], why: 'The OS is the manager nobody sees. It shares out memory, files, devices and permissions so that programs don’t have to fight over them.' },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'The OS balances many demands at once. How do you balance competing demands on your own time and energy? Any “scheduling algorithm” you use?' }
]);

CASE('A1.3.3', [
  story(`<p>Mira’s laptop is playing music, running a game, syncing a backup and pinging chat messages, all on <em>one</em> CPU core. Bit explains the trick: the OS switches between them so quickly that they <em>seem</em> to run together. But who goes next, and for how long?</p>`),
  `<p><span class="keyterm">Scheduling</span> is how the OS allocates CPU time to processes to optimize performance: keep the CPU busy, respond quickly to users, and be fair. Every switch between processes is a <b>context switch</b> (save one process’s state, load another’s), which costs a little time.</p>`,
  table(['Approach', 'How it works', 'Strength', 'Weakness'], [
    ['<b>First-come, first-served (FCFS)</b>', 'Run processes in arrival order, each until it finishes', 'Simple, fair in arrival order', 'A long job makes everyone wait (the “convoy effect”)'],
    ['<b>Round robin (RR)</b>', 'Each process gets a fixed time slice (quantum), then goes to the back of the queue', 'Responsive; nobody starves', 'Lots of context switches; quantum size matters'],
    ['<b>Priority scheduling</b>', 'Highest-priority ready process runs first', 'Important tasks go first', 'Low-priority tasks may starve (fixed by “ageing”)'],
    ['<b>Multilevel queue</b>', 'Separate queues (e.g. system, interactive, batch) with their own rules and priorities', 'Different kinds of work get suitable treatment', 'More complex; processes can get stuck in a low queue']
  ]),
  { w: 'sched', id: 's1', title: 'Be the scheduler', q: 'Run all three algorithms on the same four processes. Which gives the lowest average waiting time? Which feels most responsive for the Chat app?' },
  { w: 'quiz', id: 'q1', title: 'Pick a scheduler', q: 'A hospital monitoring system must always handle heart-rate alarms before routine logging. Which approach fits best?', options: ['Priority scheduling, with alarms ranked highest', 'First-come, first-served, so that nothing is skipped', 'Round robin, with equal time slices for all', 'A multilevel queue, with routine logging on top'], answer: 0, why: 'Critical tasks need to jump the queue, so priority-based scheduling (often a multilevel queue) is used in safety-critical systems.', hints: [null, 'In a plain queue, an alarm could be stuck behind a pile of routine logs.', 'Equal turns sound fair, but should an alarm wait for its turn?', 'Right family, wrong order. Whatever sits in the top queue runs first.'] },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Priority scheduling can “starve” low-priority work forever. Is that fair? How do real systems (and real people) avoid it?' }
]);

CASE('A1.3.4', [
  story(`<p>Mira is waiting for a parcel. Option 1: run to the door every five minutes to check (<b>polling</b>). Option 2: get on with homework and let the doorbell ring (<b>interrupt</b>). Which is smarter? “It depends,” says Bit, “and that’s the interesting part.”</p>`),
  panels([
    ['🔁 Polling', '<p>The CPU repeatedly checks a device’s status at regular intervals: “Anything yet? Anything yet?” Simple and predictable, but it wastes CPU time when nothing is happening, and an event may wait until the next check.</p>'],
    ['🔔 Interrupts', '<p>The device sends a signal when it needs attention. The CPU pauses its current work, saves its state, runs an <b>interrupt service routine</b>, then resumes. Efficient and responsive, but each interrupt has overhead and a flood of them can overwhelm the CPU.</p>']
  ]),
  { w: 'irq', id: 's1', title: 'Polling vs interrupts lab', q: 'Change how often the CPU polls the keyboard. Find the trade-off between wasted checks and delay.' },
  table(['Factor', 'Favours polling when…', 'Favours interrupts when…'], [
    ['Event frequency', 'events are very frequent and regular', 'events are rare or irregular'],
    ['CPU processing overhead', 'checks are cheap and the CPU has little else to do', 'the CPU has lots of other work'],
    ['Power source', 'mains power (wasted cycles cost less)', 'battery (sleeping until woken saves power)'],
    ['Event predictability', 'events arrive on a predictable schedule', 'events are unpredictable'],
    ['Controlled latency', 'a guaranteed, fixed checking rhythm is needed', 'the fastest possible reaction is needed'],
    ['Security concerns', 'interrupt floods could be abused', 'the system must not miss urgent events']
  ]),
  { w: 'bins', id: 'b1', title: 'Polling or interrupts?', bins: ['Polling', 'Interrupts'], items: [
    ['A keyboard on a battery-powered laptop', 1, 'Keys are pressed rarely and unpredictably, and constant checking would drain the battery.'], ['A factory sensor read exactly every 10 ms in a control loop', 0, 'A fixed, regular rhythm is exactly what polling gives you.'], ['A network card receiving packets at random times', 1, 'Packets arrive at random, so let the card announce them.'], ['A disk finishing a slow read operation', 1, 'The CPU can do other work and be told when the disk is done.'], ['A simple embedded thermometer that checks every 5 seconds', 0, 'A slow, regular check is simple and good enough.'], ['A car airbag crash sensor', 1, 'It must be handled the instant it happens.']],
    why: 'Interrupts suit unpredictable, important or rare events and save power. Polling suits regular, predictable checks where timing must be fixed.' },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'Do you “poll” your phone for messages? What would switching to “interrupts only” (notifications for important people) do to your focus and well-being?' }
]);

CASE('A1.3.5', [
  story(`<p>Two of Mira’s classmates both need the class laptop and the 3D printer. Jun grabs the laptop and waits for the printer. Aisha grabs the printer and waits for the laptop. Nobody will let go. Forever. Bit gasps: “A <b>deadlock</b>!”</p>`),
  `<p>Multitasking means many processes share limited resources (CPU, memory, files, devices). The OS faces three big challenges:</p>`,
  terms([
    ['Task scheduling', 'Choosing who runs and when, so the system stays responsive and fair.'],
    ['Resource contention', 'Several processes competing for the same resource at the same time, causing delays and bottlenecks.'],
    ['Deadlock', 'A group of processes each holding a resource while waiting for one held by another, so none can continue.']
  ]),
  clue('The four ingredients of deadlock', `<p>Deadlock can only happen when all four are true together: <b>mutual exclusion</b> (a resource can be used by one process at a time), <b>hold and wait</b>, <b>no pre-emption</b> (resources can’t be forcibly taken back), and <b>circular wait</b>. Break any one and deadlock is impossible. OSes prevent, avoid (e.g. only grant requests that keep the system in a safe state), or detect and recover (e.g. kill a process).</p>`),
  fig(`<svg viewBox="0 0 520 200" role="img" aria-label="Circular wait between two processes"><defs><marker id="dl" markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto"><path d="M0 0L9 4L0 8z" fill="#FF6B6B"/></marker></defs><circle cx="110" cy="100" r="40" fill="#FFE3E3" stroke="#24213a" stroke-width="2"/><text x="110" y="105" text-anchor="middle" font-weight="900">Jun</text><circle cx="410" cy="100" r="40" fill="#FFE3E3" stroke="#24213a" stroke-width="2"/><text x="410" y="105" text-anchor="middle" font-weight="900">Aisha</text><rect x="220" y="20" width="80" height="40" rx="8" fill="#DDEEFF" stroke="#24213a"/><text x="260" y="45" text-anchor="middle">💻 Laptop</text><rect x="220" y="140" width="80" height="40" rx="8" fill="#DDEEFF" stroke="#24213a"/><text x="260" y="165" text-anchor="middle">🖨️ Printer</text><path d="M220 40 L150 80" stroke="#22C55E" stroke-width="3"/><text x="150" y="45" font-size="11" fill="#16a34a">held by</text><path d="M150 120 L215 155" stroke="#FF6B6B" stroke-width="3" marker-end="url(#dl)"/><text x="140" y="165" font-size="11" fill="#e0475b">waits for</text><path d="M300 160 L370 120" stroke="#22C55E" stroke-width="3"/><path d="M370 80 L305 45" stroke="#FF6B6B" stroke-width="3" marker-end="url(#dl)"/></svg>`, 'Each holds what the other needs: a circular wait.'),
  { w: 'quiz', id: 'q1', title: 'Break the deadlock', q: 'The school sets a rule: “Always book the laptop before the printer.” Which deadlock condition does this break?', options: ['Circular wait', 'Mutual exclusion', 'No pre-emption', 'Hold and wait'], answer: 0, why: 'A fixed ordering of resources means no cycle of waiting can form, so circular wait is impossible.', hints: [null, 'The printer still can’t be used by two jobs at once. That hasn’t changed.', 'Nobody is having a device taken away from them here.', 'A student can still hold the laptop while waiting for the printer.'] },
  { w: 'reveal', id: 'p1', title: 'Contention in the wild', q: 'Concert tickets go on sale at 10:00 and 500,000 fans click “buy”. What resources are contended, and how could the ticketing system cope?', a: 'Contended resources: server CPU time, database rows for each seat, network bandwidth. Strategies: a virtual queue (scheduling), locking a seat for a few minutes while someone pays (mutual exclusion with timeout, so no deadlock), scaling out with more servers, and rate limiting.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Deadlocks happen in group projects too (“I’ll start when you finish your part”). How could your group communicate to avoid one?' }
]);

CASE('A1.3.6', [
  story(`<p>It’s 34°C in Singapore and Mira’s classroom air-conditioner is either freezing or tropical. Bit opens the control panel: “Let’s see how a control system is <em>supposed</em> to keep things just right.”</p>`),
  `<p>A <span class="keyterm">control system</span> manages the behaviour of a device or process to reach a goal. It follows <b>input → process → output</b>, and good ones add <b>feedback</b>.</p>`,
  panels([
    ['🔓 Open-loop', '<p>Acts without checking the result. A toaster heats for 2 minutes whatever the bread looks like; a basic sprinkler runs on a timer even in the rain. Simple and cheap, but can’t correct errors.</p>'],
    ['🔁 Closed-loop', '<p>Uses <b>feedback</b>: a sensor measures the output, the controller compares it with the <b>set point</b> and adjusts. Air-conditioners, cruise control and autopilots work like this. Accurate and adaptive, but more complex.</p>']
  ]),
  terms([
    ['Sensor', 'Measures a physical quantity (temperature, light, distance, pressure) and produces a signal.'],
    ['Controller', 'The “brain” (often a microcontroller) that runs the control algorithm.'],
    ['Control algorithm', 'The rules the controller follows, e.g. “if temperature &gt; set point + 0.5, turn cooling on”.'],
    ['Actuator', 'Makes something happen physically: motor, valve, heater, pump, speaker.'],
    ['Transducer', 'Converts energy from one form to another, e.g. a microphone (sound → electrical) or a speaker (electrical → sound). Sensors and actuators are both kinds of transducer.']
  ]),
  { w: 'thermo', id: 's1', title: 'Thermostat simulator', q: 'Run the heater with and without feedback. A cold snap hits halfway. Which system keeps the room near the set point?' },
  { w: 'match', id: 'm1', title: 'Label the robot vacuum', pairs: [['Bump and cliff detectors', 'Sensor'], ['Wheel motors', 'Actuator'], ['Microcontroller on the circuit board', 'Controller'], ['“If a wall is closer than 5 cm, turn 90°”', 'Control algorithm'], ['Comparing actual position to the map and correcting', 'Feedback']], why: 'Sense, decide, act, then check the result and correct. That loop is every control system.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'You have feedback loops too: you study, get feedback, adjust. Where in your learning could you add a better “sensor” to get feedback sooner?' }
]);

CASE('A1.3.7', [
  story(`<p>Mira takes a field trip around Singapore: driverless MRT trains, traffic lights that change with the queue, an automatic door at the mall, a smart irrigation system at Gardens by the Bay. “They’re all control systems,” Bit says. “Same ingredients, different recipes.”</p>`),
  table(['System', 'Sensors (input)', 'Algorithm (process)', 'Actuators (output)'], [
    ['🚗 Autonomous vehicle', 'Cameras, lidar, radar, GPS, speed', 'Object detection, path planning, decisions in milliseconds', 'Steering, brakes, accelerator'],
    ['🌡️ Home thermostat', 'Temperature sensor', 'Compare with set point; switch on/off with a margin', 'Heater / cooler'],
    ['🛗 Elevator', 'Call buttons, floor sensors, door sensors, weight sensor', 'Choose which car serves which call; door safety rules', 'Motors, door motors, display'],
    ['🧺 Washing machine', 'Water level, temperature, drum speed, door lock', 'Run the programme stages; adjust for load', 'Valves, heater, drum motor, pump'],
    ['🚦 Traffic signals', 'Inductive loops in the road, cameras, pedestrian buttons', 'Adjust green times to queues; prioritize emergency vehicles', 'Lights, crossing signals'],
    ['💧 Irrigation', 'Soil moisture, rain, weather forecast', 'Water only when dry and no rain is expected', 'Pumps, valves'],
    ['🏠 Home security', 'Motion (PIR), door contacts, cameras', 'Armed/disarmed rules, alert logic', 'Alarm siren, notifications, locks'],
    ['🚪 Automatic door', 'Motion or infrared presence sensor', 'Open when someone approaches; stay open while someone is in the doorway', 'Door motor']
  ]),
  { w: 'bins', id: 'b1', title: 'Sensor, algorithm or actuator?', q: 'For the traffic-light system, sort the parts.', bins: ['Sensor', 'Control algorithm', 'Actuator'], items: [['Inductive loop that detects waiting cars', 0, 'It detects something out in the world.'], ['“Extend green if more than 10 cars are queued”', 1, 'A rule that turns readings into a decision.'], ['The red/amber/green lamps', 2, 'They do something in the world.'], ['Pedestrian push-button', 0, 'It tells the system someone is waiting.'], ['“Give buses priority after 7 am”', 1, 'A rule in the software.'], ['Speaker that beeps for visually impaired walkers', 2, 'An output that acts on the world.']], why: 'Sensors bring information in, the algorithm decides, and actuators carry the decision out.' },
  { w: 'reveal', id: 'p1', title: 'Design challenge', q: 'Design a control system for a school canteen’s self-clearing tray return belt. List the sensors, the algorithm rules, and the actuators. Is it open- or closed-loop?', a: 'One possible design: sensors: a weight sensor or infrared beam to detect a tray, a jam sensor (motor current), an emergency stop. Algorithm: run the belt when a tray is detected; stop if a jam is detected or the e-stop is pressed; sleep after 2 minutes idle. Actuators: belt motor, warning light, buzzer. It is closed-loop because it reacts to what the sensors detect.' },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'Autonomous systems make decisions that affect people’s safety. Who should be responsible when one gets it wrong: the programmer, the company, or the owner?' }
]);

/* ===================== A1.4 Translation ===================== */
CASE('A1.4.1', [
  story(`<p>Mira writes a Python game and her friend Diego writes one in C++. Mira hits Run and it starts instantly; Diego waits for a “build” first, but then his game runs much faster. Bit explains: “Same goal, different translators. A computer only understands machine code, so your code must be translated.”</p>`),
  panels([
    ['📖 Interpreter', '<p>Translates and runs the source code <b>one statement at a time</b>, every time the program runs. Starts instantly, stops at the first error it reaches and shows exactly where, great for learning and quick experiments. Usually slower to run, and the source code must be shipped with an interpreter. Examples: Python, JavaScript (historically), Ruby.</p>'],
    ['🏭 Compiler', '<p>Translates the <b>whole program</b> into machine code (an executable) <b>before</b> running. Reports many errors at once before anything runs; the result runs fast and doesn’t need the source code. But compiling takes time and the executable only runs on the platform it was built for. Examples: C, C++, Rust, Go.</p>']
  ]),
  clue('The clever hybrids', `<p><b>Bytecode interpreters:</b> Java compiles source code into platform-independent <b>bytecode</b> (.class files) which a virtual machine (the JVM) runs on any device: “write once, run anywhere”. Python also quietly compiles to bytecode first. <b>Just-in-time (JIT) compilation:</b> the virtual machine watches which parts run most often and compiles those “hot spots” to native machine code while the program runs, getting close to compiled speed. Used by the JVM, C#/.NET and modern JavaScript engines.</p>`),
  table(['', 'Interpreter', 'Compiler', 'Bytecode + JIT'], [
    ['Error detection', 'At run time, one at a time', 'Before running, all syntax errors at once', 'Syntax at compile; others at run time'],
    ['Translation time', 'None up front, but every run', 'Slow up front, none afterwards', 'Quick compile to bytecode; JIT during run'],
    ['Execution speed', 'Slower', 'Fastest', 'Fast after warm-up'],
    ['Portability', 'Runs anywhere with the interpreter', 'Must recompile per platform', 'Bytecode runs on any VM'],
    ['Best for', 'Learning, scripting, prototyping', 'Games, OS, performance-critical apps', 'Cross-platform apps, servers, Android']
  ]),
  { w: 'code', id: 'c1', title: 'Feel the difference', q: 'These two programs do the same thing. Run both. The Java one is compiled to bytecode, then run on a JVM in your browser (notice the compile step!); the Python one is interpreted.',
    py: `import time\nstart = time.time()\ntotal = 0\nfor i in range(1_000_000):\n    total += i * i\nprint("Total:", total)\nprint("Python took", round(time.time() - start, 3), "seconds")`,
    java: `public class Main {\n    public static void main(String[] args) {\n        long start = System.currentTimeMillis();\n        long total = 0;\n        for (int i = 0; i < 1000000; i++) {\n            total += (long) i * i;\n        }\n        System.out.println("Total: " + total);\n        System.out.println("Java took " + (System.currentTimeMillis() - start) / 1000.0 + " seconds");\n    }\n}` },
  { w: 'bins', id: 'b1', title: 'Which translation approach?', bins: ['Interpreter', 'Compiler', 'Bytecode + JIT'], items: [['A data scientist exploring data line by line', 0, 'Run a line, see the result, try the next: that’s interpreting.'], ['A AAA console game engine needing every frame of speed', 1, 'Translated fully in advance into fast machine code.'], ['An Android app that must run on thousands of phone models', 2, 'One portable bytecode, sped up on each phone as it runs.'], ['A beginner learning to code who wants instant feedback', 0, 'Errors show up straight away, one line at a time.'], ['Firmware for a washing machine microcontroller', 1, 'A tiny chip needs small, fast, ready-made machine code.'], ['A large banking web server that must run on any OS', 2, 'Write once and run on any OS with the virtual machine, while JIT makes the busy parts fast.']], why: 'Interpreters trade speed for instant feedback. Compilers trade a wait for speed. Bytecode with JIT aims for portability with most of the speed.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'You are building an app for your school. Which language/translation approach would you pick, and what are you giving up?' }
]);
