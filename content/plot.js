/* The running mystery of each land. Every case a learner cracks unlocks one clue; the land's "case file"
   (on the land page) collects them, and once the clues on the learner's path are in, they name the culprit.
   premise / finale carry two voices: sl (younger Mira) and hl (Mira about 18, working alongside adults).
   The mystery can always be solved from the non-HL clues; HL clues are extra evidence. */
window.PLOT = {
  A1: {
    title: 'The Night Star Hopper Froze', icon: '🕹️',
    premise: {
      sl: `<p>9:41 pm, grand-final night at the Silicon Workshop. Auntie Pang, 61, noodle-stall owner and undefeated queen of the workshop’s home-built arcade cabinet <b>Star Hopper</b>, is seconds away from the highest score anyone has ever seen. Then the picture freezes. The music hangs on one long note. No button does anything.</p><p>Ms Oh, who runs the workshop, drops the cabinet keys into Mira’s hand. “The rematch is in two weeks. Find out what happened, and prove it.”</p>`,
      hl: `<p>9:41 pm, grand-final night at the Silicon Workshop. Auntie Pang, 61, noodle-stall owner and undefeated queen of the workshop’s home-built arcade cabinet <b>Star Hopper</b>, is seconds away from the highest score anyone has ever seen. Then the picture freezes. The music hangs on one long note. No button does anything.</p><p>Mira has spent a year here as a volunteer repair technician, so the incident lands on her bench. Ms Oh’s brief is the one working engineers get: “I don’t want a guess and I don’t want somebody to blame. I want the root cause, what made it worse, and a fix, in writing, before the rematch.”</p>`
    },
    clues: {
      'A1.1.1': `The control unit is still stepping and the program counter is still changing. The CPU never stopped. Whatever froze Star Hopper, it was not a dead processor. It was a <b>busy</b> one.`,
      'A1.1.2': `The last frame is still on screen, every pixel perfect: Auntie Pang’s ship, one comet, and a score of 65,530. The GPU drew its final picture flawlessly. It simply was never asked to draw another.`,
      'A1.1.3': `The activity log for 9:41 pm shows the GPU 2% busy and one CPU core pinned at 100%. The hold-up is a single chain of step-after-step work, the kind only a CPU core does.`,
      'A1.1.4': `A peek into RAM finds the cell labelled SCORE holding the value <b>4</b>. Four?! The screen says 65,530. The ROM chip matches its factory copy byte for byte, so nobody has tampered with the game code.`,
      'A1.1.5': `Single-stepping the CPU shows the same four instructions fetched, decoded and executed again and again: add 10 to the digits on screen, compare with SCORE, not equal, jump back. A loop with no way out.`,
      'A1.1.6': `Three of the four cores sat idle all night. Each turn of that loop needs the answer from the turn before, so no pipeline and no extra core could have finished it any sooner.`,
      'A1.1.7': `The SSD is healthy and only 40% full. Its newest file, <code>highscores.dat</code>, is stamped 9:41:07 pm and stops halfway through a line. The cabinet froze while getting ready to save a new record.`,
      'A1.1.8': `The save file is packed with lossless compression, so unpacking it brings back every old score exactly. The record to beat was 64,900. The entry being written when everything stopped has a name, PANG, and no score yet.`,
      'A1.1.9': `Star Hopper posts scores to an online leaderboard, a service the workshop rents (SaaS). The provider’s status page was green all evening, and its log shows nothing arriving from the cabinet after 9:40 pm. The cloud is innocent.`,
      'A1.2.1': `The game keeps the score in <b>16 bits</b>. The biggest number 16 bits can hold is FFFF in hex: 65,535. Auntie Pang was on 65,530 when she hit a 10-point comet. 65,540 does not fit, so the count wrapped round to 4.`,
      'A1.2.2': `The digits on screen are stored separately from the score, as five character codes, and they roll upwards 10 at a time like a car’s mileage counter. From 65,530 they can show 65,540, 65,550 and so on, but never a number ending in 4.`,
      'A1.2.3': `The “stop rolling” signal comes out of an AND gate fed by digit-by-digit matches. It switches on only when the screen matches SCORE <b>exactly</b>. Close does not count. Going past does not count.`,
      'A1.2.4': `Mira writes the truth table for “keep rolling”. It is true on every row except the single row where screen = SCORE. With the screen counting in tens and SCORE sitting at 4, that row never comes up.`,
      'A1.2.5': `On the circuit drawing the comparator has two outputs, “equal” and “greater than”. Only “equal” is wired up. Had the designer OR-ed the two together, the rolling would have stopped on the very next step.`,
      'A1.3.1': `The cabinet runs a tiny operating system. The last line in its log reads <code>21:41:07 scoreboard started</code>. There is no “scoreboard finished”. There is no line after it at all.`,
      'A1.3.2': `The OS did its other jobs properly: memory tidy, files in order, nobody logged in from outside. Its process table shows one process, <code>scoreboard</code>, holding the CPU and never handing it back.`,
      'A1.3.3': `This OS schedules first come, first served, with no time slices: a process runs until it says it is done. Scoreboard never says so. That is why one stuck animation froze the game, the save and everything queued behind it.`,
      'A1.3.4': `The buttons and coin slot are <b>polled</b> by the game loop: “anything pressed? anything pressed?” With the game stuck in the queue, nobody was asking. A reset button on an interrupt would have cut straight through.`,
      'A1.3.5': `The save routine had locked <code>highscores.dat</code> and was waiting for scoreboard to hand over the final score. Scoreboard was never going to finish. One process holding a resource while waiting forever on another: that is why the file stops mid-line.`,
      'A1.3.6': `The cooling fan has its own little control loop: sensor, controller, fan. Its record shows a steady 41 °C all night. The feedback loop did its job, so overheating comes off the suspect list.`,
      'A1.3.7': `Arcade cabinets usually carry a watchdog timer, a control system that restarts a machine that stops answering. This one’s jumper is unplugged, with a sticky note: “kept resetting during testing, will reconnect later”. The note is six years old.`,
      'A1.4.1': `The game was compiled years ago, so its machine code cannot simply be read like a story. The source turns up on an old backup. Beside the score variable is a comment: “16 bits is plenty. Nobody is THAT good.”`
    },
    accuse: {
      q: 'The rematch is tomorrow. What froze Star Hopper?',
      options: [
        ['The processor overheated and shut itself down.', 'A shut-down CPU does nothing at all. Look again at what the CPU was doing when Mira single-stepped it.'],
        ['The score outgrew its 16-bit box and wrapped round, so a loop waiting for an exact match ran forever and hogged the CPU.', null],
        ['The storage drive filled up, so the new record could not be saved.', 'The drive had plenty of room. The half-written file is a symptom: ask what the save was waiting for.'],
        ['The online leaderboard went down and the cabinet hung waiting for it.', 'The cloud service was up all evening. The trouble started inside the cabinet, before anything was sent.']
      ],
      answer: 1
    },
    finale: {
      all: `<p><b>Case closed.</b> Three small decisions lined up. The score lived in a 16-bit box that tops out at 65,535, so Auntie Pang’s 65,540 wrapped round to 4. The scoreboard animation waited for the digits on screen to <i>equal</i> the score exactly, which could now never happen, so it looped forever. And an operating system with no time slices let that one loop starve everything else, the reset button included.</p><p>The fixes fit on a sticky note: give the score 32 bits, test “greater than or equal”, share the CPU in turns. Star Hopper is in good company, too. In the 1980 arcade classic Pac-Man the level number was kept in 8 bits, and at level 256 it overflows and scrambles half the maze.</p>`,
      sl: `<p>At the rematch Auntie Pang scores 71,220. The cabinet plays its little fanfare, saves the record, and asks for another coin. She pins Mira’s one-page report above her noodle stall.</p>`,
      hl: `<p>Mira’s write-up names no culprit, only causes: a root cause (the overflow), a trigger (the exact-match test) and two things that made it worse (the scheduler, and a watchdog timer unplugged six years ago). Ms Oh reconnects the watchdog herself. At the rematch Auntie Pang scores 71,220, and the cabinet just asks for another coin.</p>`
    }
  },

  A2: {
    title: 'The Clinic Call That Kept Dropping', icon: '🏮',
    premise: {
      sl: `<p>Lantern Island, out on the edge of the Packet Archipelago, has one small clinic and no specialist doctor. So every evening Nurse Farid wheels out a video cart and patients talk to the mainland hospital. Until festival week. Each night, soon after 8 pm, the picture freezes and the call drops, sometimes for twenty minutes.</p><p>Mira is staying with her aunt on the island. “You like networks,” says Nurse Farid, handing her a torch and the key to the comms cupboard. “Somewhere between this cart and that hospital, something is going wrong. Would you look?”</p>`,
      hl: `<p>Lantern Island, out on the edge of the Packet Archipelago, has one small clinic and no specialist doctor. So every evening Nurse Farid wheels out a video cart and patients talk to the mainland hospital. Until festival week. Each night, soon after 8 pm, the picture freezes and the call drops, sometimes for twenty minutes.</p><p>Mira is on a term’s placement with the volunteer crew that looks after the outer islands’ networks, and this ticket has her name on it. The brief: work through the network one piece at a time, rule things out with evidence, and leave the clinic with a fix they can maintain themselves.</p>`
    },
    clues: {
      'A2.1.1': `Clinic cart, market card readers and visitors’ phones all sit on one island LAN. The link to the mainland is the WAN, and the hospital can reach the island’s router across it the whole time. Whatever breaks is on the island’s side.`,
      'A2.1.2': `Everything leaving the island rides one undersea cable to a mainland data centre. The cable’s monitoring shows a clean signal at 8 pm on every night the call dropped. The big infrastructure is doing its job.`,
      'A2.1.3': `The comms cupboard holds one router, one switch and four wireless access points. The access points’ log shows 31 devices connected at 7:30 pm, and more than 240 by 8:05 pm. Festival crowds.`,
      'A2.1.4': `A packet capture at 8:02 pm shows the cart calling out DHCP “is there an address for me?” again and again, with no answer. The video itself runs over UDP, which never resends, so the picture simply dies.`,
      'A2.1.5': `Layer by layer, bottom up: the Wi-Fi link is fine, but at the internet layer the cart has <b>no IP address</b>. The layers above never get a chance. The hospital’s app is not the problem.`,
      'A2.2.1': `The island network is a star: everything hangs off the central switch. A star’s weak spot is its centre, yet the switch’s lights stay green and the wired till at the jetty works all evening. The centre is holding.`,
      'A2.2.2': `The DHCP server’s lease table hands out 192.168.1.10 to 192.168.1.249: 240 addresses, each lent for 20 minutes. At 8:03 pm every single one is taken.`,
      'A2.2.3': `The video call is client–server: the cart is a client of the hospital’s server. Mainland clinics using the very same server had no drops that week. The server is doing fine.`,
      'A2.2.4': `The network plan shows one flat network, 192.168.1.0/24, shared by the clinic, the stalls and the free “LanternWiFi” for visitors. No subnets, no VLANs. The cart competes with every tourist’s phone.`,
      'A2.3.1': `The cart has a <b>dynamic</b> address that it must renew every 20 minutes. A /24 network offers at most 254 usable addresses. The night market draws about 600 visitors.`,
      'A2.3.2': `Signal strength at the clinic is excellent, and the fibre up to the mast tests clean. Nothing is wrong with the path the data would take, by glass or by radio.`,
      'A2.3.3': `The packets that do get sent arrive at the hospital, by whatever routes, and reassemble perfectly. Nothing is being lost on the way. During the drop, packets are simply never sent.`,
      'A2.3.4': `The routers’ tables stay steady all evening: no routes vanish, none flap. The way to the mainland never changes.`,
      'A2.4.1': `The firewall log shows nothing from the cart being blocked. The NAT table, which lets the whole island share one public address, lists 240 private devices busy at 8:05 pm.`,
      'A2.4.2': `Could it be an attack that grabs every address on purpose? The 240 devices come from dozens of ordinary phone makers and trickle in at walking pace as the ferry unloads. That is a crowd, not an attacker.`,
      'A2.4.3': `A look at the network’s defences finds three simple ones missing: no reserved address for the cart, no separate guest network, and no limit on how long a visitor’s phone may keep an address.`,
      'A2.4.4': `The hospital’s digital certificate is valid for another year. During a drop the encrypted session never even begins: no handshake at all. Encryption is not what fails.`
    },
    accuse: {
      q: 'Nurse Farid needs an answer before tonight’s clinic. Why does the call drop?',
      options: [
        ['The undersea cable to the mainland keeps failing in the evening.', 'The cable’s signal was clean, and the hospital could reach the island’s router throughout. Look closer to the cart.'],
        ['Someone is attacking the clinic to block its calls.', 'The firewall blocked nothing, and those 240 devices behave like festival visitors. Count the addresses instead.'],
        ['The festival crowd uses up every address on the one shared network, so the cart cannot renew its own.', null],
        ['The hospital’s security certificate has expired.', 'The certificate is valid, and during a drop the secure session never even starts. What does the cart lack before that?']
      ],
      answer: 2
    },
    finale: {
      all: `<p><b>Case closed.</b> Nobody cut a cable and nobody attacked the clinic. The island runs one flat network with 240 addresses to lend, each for 20 minutes. When the ferry unloads 600 festival visitors, their phones snap up every address. The next time the cart’s lease runs out, there is nothing left to renew with, so it drops off the network until some visitor wanders out of range and frees one.</p><p>The fix takes an afternoon: split the network into segments, give visitors their own pool with short leases, and reserve one address that belongs to the cart and nobody else.</p>`,
      sl: `<p>That night the market is the busiest of the week. On the clinic’s screen, a mainland doctor waves at a six-year-old with a bandaged knee, and the picture does not so much as flicker. Nurse Farid tapes Mira’s network sketch inside the cupboard door.</p>`,
      hl: `<p>Mira’s hand-over note fits on one page: what was ruled out and how, the new address plan, and how to check the lease table if it ever happens again. That night the market is the busiest of the week, and the clinic’s picture does not so much as flicker.</p>`
    }
  },

  A3: {
    title: 'The Atlas in Two Places', icon: '📕',
    premise: {
      sl: `<p>The Living Library owns exactly one copy of <b>The Atlas of Tides</b>. On Wednesday morning the front-desk screen says it is on loan to two readers at once, both called Tan Wei Ling. One is a retired ferry captain who has it open on his kitchen table. The other is a Year 9 student who has never touched it, and who has just received a $45 “please return or replace” notice.</p><p>Mr Devan, the librarian, slides the notice across the desk. “The computer says she has it. She says she doesn’t. Mira, one of them is wrong, and I would like it not to be the child.”</p>`,
      hl: `<p>The Living Library owns exactly one copy of <b>The Atlas of Tides</b>. On Wednesday morning the front-desk screen says it is on loan to two readers at once, both called Tan Wei Ling. One is a retired ferry captain who has it open on his kitchen table. The other is a Year 9 student who has never touched it, and who has just received a $45 “please return or replace” notice.</p><p>Mira works two afternoons a week as the library’s systems assistant, which makes this her problem. Mr Devan, the librarian, is calm about it: “People will forgive us a mistake. They will not forgive us for not knowing why. Find the why.”</p>`
    },
    clues: {
      'A3.1.1': `Until last month the library ran on a spreadsheet, and it was imported straight into a database table without a redesign. The same fact, a reader’s name, is typed out again in row after row.`,
      'A3.2.1': `The design on paper says “each loan belongs to exactly one member”. The table that was actually built has nothing that enforces it. The plan and the building have drifted apart.`,
      'A3.2.2': `On the ERD, the line from Loan to Member ends in the “exactly one” mark. A screen showing two borrowers for one loan is breaking the diagram, so the data is not following the design.`,
      'A3.2.3': `In the Member table, <code>member_id</code> is an INTEGER. In the Loan table there is no member_id column at all, only <code>borrower_name VARCHAR(40)</code>.`,
      'A3.2.4': `Loan has no foreign key pointing at Member. It links to readers by <b>name</b>, and names are not unique: member 1042 and member 2371 are both “Tan Wei Ling”.`,
      'A3.2.5': `The loan row also stores the borrower’s phone number, a fact about the reader rather than the loan. It is the ferry captain’s number. So the row itself knows exactly who borrowed the atlas.`,
      'A3.2.6': `Mira normalizes a copy of the data to 3NF, with loans pointing at <code>member_id</code>. On the copy the double loan disappears: one loan, one reader, member 1042.`,
      'A3.2.7': `An old note explains the name column: it was copied into Loan on purpose, to save the front-desk screen a join. A fair trade-off for speed, but nobody kept the id alongside it or wrote the decision down.`,
      'A3.3.1': `The database’s own records show no new permissions granted and no table definitions changed that week. Against the atlas there is exactly one INSERT into Loan. One row. So where does the second borrower come from?`,
      'A3.3.2': `The front-desk screen runs <code>… JOIN Member ON Loan.borrower_name = Member.name</code>. One loan row meets two members with that name, so the join hands back two rows. The “second loan” is made by the query.`,
      'A3.3.3': `Nobody ran an UPDATE or a DELETE on that loan. Its row has not changed since Tuesday, 4:12 pm, when the ferry captain checked the atlas out.`,
      'A3.3.4': `<code>COUNT(*)</code> on Loan for the atlas gives 1. Counting the rows on the front-desk screen gives 2. A <code>GROUP BY name HAVING COUNT(*) &gt; 1</code> on Member finds three more pairs of namesakes: three more ghost loans waiting to happen.`,
      'A3.3.5': `The front desk does not read the tables directly. It reads a view called <code>CurrentLoans</code>, which stores the query, not the data. Fix that one view and every screen that uses it is fixed.`,
      'A3.3.6': `Tuesday’s loan was written in one complete transaction: begun, committed, done. No crash, no half-finished write. The stored data is sound.`,
      'A3.4.1': `The branch’s kiosk keeps a fast in-memory copy of <code>CurrentLoans</code>. It shows the same two rows, because it faithfully copies whatever the view says.`,
      'A3.4.2': `The nightly data warehouse loads loans straight from the Loan table. For Tuesday it holds one loan of the atlas. The warehouse and the front desk disagree, and the warehouse never uses the name join.`,
      'A3.4.3': `Mining a year of complaints turns up a pattern: every “I never borrowed that” letter came from a reader who shares a name with another member.`,
      'A3.4.4': `The library’s two branches each hold a replica of the database, and for this loan they agree with each other exactly. This is not a case of copies falling out of step.`
    },
    accuse: {
      q: 'Mr Devan has the $45 notice in his hand. What really happened?',
      options: [
        ['Loans are matched to readers by name instead of by a key, so one loan joined to two namesakes.', null],
        ['Somebody forged a second loan to pin the missing atlas on the student.', 'The records show exactly one INSERT and no changes afterwards. Count the rows in the Loan table, then count the rows on the screen.'],
        ['The server crashed halfway through saving the loan and wrote it twice.', 'The loan went in as one complete transaction, and there is only one row. The doubling happens later, when the data is read.'],
        ['The two branches’ copies of the database fell out of step.', 'Both replicas agree with each other. The puzzle is why a single stored loan shows up as two.']
      ],
      answer: 0
    },
    finale: {
      all: `<p><b>Case closed.</b> There was only ever one loan. When the old spreadsheet was imported, loans kept pointing at readers by name, and nobody added a proper key. The front-desk screen joins loans to members on that name, and this library has two members called Tan Wei Ling. One loan, two matches, two rows on screen, and one very unfair letter.</p><p>The repair: give Loan a <code>member_id</code> foreign key, fill it in from the details each row already holds, and rewrite the join to use it. A name tells you what to call someone. A key tells you who they are.</p>`,
      sl: `<p>Mr Devan tears up the notice and writes an apology by hand. The student gets first pick of next month’s new arrivals. The ferry captain, hearing the story, returns the atlas a week early with a bookmark that says “Member 1042, at your service”.</p>`,
      hl: `<p>Mira’s change goes in on Thursday night with a rollback plan and a test: every loan must match exactly one member. It passes, along with three other pairs of namesakes who will now never get the wrong letter. Mr Devan tears up the notice and writes the apology by hand.</p>`
    }
  },

  A4: {
    title: 'Sprout and the Purple Trays', icon: '🌱',
    premise: {
      sl: `<p>The Learning Greenhouse has a new helper: <b>Sprout</b>, a plant-doctor AI that looks at photos of seedlings and sends the sick ones to the compost bin before a disease can spread. In the lab Sprout scored 97%. Everyone cheered.</p><p>Three weeks later, Madam Rosnah, the head gardener, stops Mira at the door holding a tray of perfectly green basil. “Your clever robot threw this away. And thirty-nine trays like it. Nothing is wrong with them. So what is wrong with <i>it</i>?”</p>`,
      hl: `<p>The Learning Greenhouse has a new helper: <b>Sprout</b>, a plant-doctor AI that looks at photos of seedlings and sends the sick ones to the compost bin before a disease can spread. In the lab Sprout scored 97%. Everyone cheered.</p><p>Three weeks later, forty healthy trays have been binned. Mira is the intern on the greenhouse’s data team, and Madam Rosnah, the head gardener, puts it to her plainly: “I have grown basil for thirty years and I can explain every plant I throw away. Your model cannot. Until it can, it does not touch my seedlings.”</p>`
    },
    clues: {
      'A4.1.1': `Sprout is a supervised learner: it was shown thousands of photos labelled “healthy” or “sick” and found whatever pattern best separates the two piles. Nobody told it that the pattern had to be about leaves.`,
      'A4.1.2': `Mira runs the same photos through Sprout on the lab’s big GPU and on the little chip inside the greenhouse camera. The answers match, tray for tray. The hardware is faithfully doing what the model says.`,
      'A4.2.1': `Cleaning the training data turns up duplicates: 300 of the “sick” photos are the same 12 leaves, snapped again and again on the quarantine bench. The model has seen far fewer sick plants than anyone thought.`,
      'A4.2.2': `Ranking the features by how much Sprout relies on them puts one at the top by a long way: the average colour of the whole picture. Leaf-spot texture comes fifth.`,
      'A4.2.3': `Squashing each photo down to two dimensions makes two neat clumps appear. Colour the dots by health and both clumps are mixed. Colour them by lighting and they separate perfectly.`,
      'A4.3.1': `Trays binned per day, plotted against days since the lamps in Bay 3 were replaced: an almost straight line climbing from zero. Before the new lamps, hardly a single healthy tray was binned.`,
      'A4.3.2': `For a healthy tray that Sprout binned, the five most similar training photos are all sick plants under purple light. A decision tree trained on the same data asks one question first: “Is the picture purplish?”`,
      'A4.3.3': `That 97% was measured on a test set that was 95% healthy plants, so calling everything healthy would have scored 95. Out in the greenhouse, only about 1 in 8 of the trays Sprout calls “sick” really is.`,
      'A4.3.4': `Clustering the photos of the forty binned trays, with no labels at all, gives a single tight group. Every one of them came from Bay 3.`,
      'A4.3.5': `Mining the bin log for rules finds a strong one: {Bay 3, lamps on} → {binned}, true 93% of the time. Plant variety, age and watering day appear in no strong rule at all.`,
      'A4.3.6': `Sprout’s robot arm learns by reward: +1 for every tray it bins that Sprout called sick. There is no penalty for binning a healthy tray. It has been taught to be trigger-happy.`,
      'A4.3.7': `Could the new watering schedule, evolved by a genetic algorithm last month, be harming Bay 3? Lab tests on the binned trays come back clean. The plants really are healthy.`,
      'A4.3.8': `Inside the network, the neurons that fire hardest on “sick” photos respond to a purple tint. They fire just as hard on a purple sheet of paper with no plant on it.`,
      'A4.3.9': `A heat-map of where Sprout’s convolutional layers “look” lights up the bench and the edges of the tray. The leaves in the middle of the picture are almost dark.`,
      'A4.3.10': `A plainer model, trained only on close-up crops of leaves, scores 91% in the lab, lower than Sprout. In the greenhouse it gets Bay 3 right. The best score on paper was not the best model for the job.`,
      'A4.4.1': `Every “sick” photo in the training set was taken on the quarantine bench, under its purple grow-lamp. Every “healthy” photo was taken in daylight. The data was biased before Sprout learned a thing, and nobody was responsible for checking.`,
      'A4.4.2': `Three weeks ago the greenhouse fitted energy-saving purple grow-lamps in Bay 3. All forty binned trays came from Bay 3. The world changed after the model was trained, and nobody told the model.`
    },
    accuse: {
      q: 'Madam Rosnah wants one sentence she can believe. Why is Sprout binning healthy trays?',
      options: [
        ['The camera chip in the greenhouse is faulty and garbles the photos.', 'The lab GPU and the greenhouse chip give the same answers on the same photos. The fault travels with the model.'],
        ['A real disease is spreading in Bay 3 that people cannot see yet.', 'The binned trays tested clean in the lab. Ask what else is special about Bay 3.'],
        ['Someone swapped the labels in the training data on purpose.', 'The labels are honest: sick plants are labelled sick. Look at where and how those photos were taken.'],
        ['Sprout learned “purple light means sick”, because every sick photo it trained on was taken under the purple lamp.', null]
      ],
      answer: 3
    },
    finale: {
      all: `<p><b>Case closed.</b> Sprout never learned what a sick leaf looks like. Every sick plant it was shown had been photographed on the quarantine bench under a purple lamp, and every healthy one in daylight, so the easiest pattern to learn was “purple means sick”. It worked beautifully until Bay 3 got purple lamps of its own.</p><p>Researchers have built this trap on purpose to make the point: in 2016 a team trained a model to tell wolves from huskies using photos where every wolf stood in snow. It learned to spot the snow. The cure is the same here. Photograph healthy and sick plants under every kind of light, test on photos from the real greenhouse, and make the model show where it is looking.</p>`,
      sl: `<p>Retrained, Sprout gets Bay 3 right. Madam Rosnah watches the heat-map glow over a spotted leaf and nods once, which from her is a standing ovation. Then she hands Mira a tray of rescued basil. “For your trouble.”</p>`,
      hl: `<p>Mira’s recommendation to the team has three lines: fix the data, report precision and recall instead of one headline number, and keep a person in the loop until the model can show its reasons. Retrained, Sprout gets Bay 3 right. Madam Rosnah watches the heat-map glow over a spotted leaf and nods once. “Now it can explain itself. It may stay.”</p>`
    }
  },

  B1: {
    title: 'The Wednesday Queue', icon: '🍜',
    premise: {
      sl: `<p>The canteen committee’s complaint was “the canteen is a disaster”. Five lunchtimes with a stopwatch turned that into something much stranger. On Monday, Tuesday, Thursday and Friday the queue peaks at about 26 people. On Wednesday it peaks at 50.</p><p>Same canteen. Same stalls. Same students. “So what,” says Bit, “is different about Wednesdays?” Mira underlines the question twice. That is the case.</p>`,
      hl: `<p>The canteen committee’s complaint was “the canteen is a disaster”. Five lunchtimes with a stopwatch turned that into something much stranger. On Monday, Tuesday, Thursday and Friday the queue peaks at about 26 people. On Wednesday it peaks at 50.</p><p>As the student council’s tech lead, Mira could propose an app this afternoon and be thanked for it. She would rather be right. “Before anyone builds anything,” she tells the committee, “I want to know why Wednesday is twice as bad. Give me the four tools and a week.”</p>`
    },
    clues: {
      'B1.1.1': `Pinned down properly, the problem is no longer “the canteen is slow”. It is “the Wednesday queue peaks at 50 when every other day peaks at 26”. Now there is something to measure, and one day to explain.`,
      'B1.1.2': `Decomposed, lunch is four steps: arrive, order, pay, collect. The stopwatch says ordering and collecting take the same time every day. Paying takes about 10 seconds on most days and about 25 on Wednesdays. One step stands out.`,
      'B1.1.3': `Strip away the menu, the weather and the noise, and a queue is just arrivals against service. The gate counter shows the same number of students arriving every day. Wednesday has no extra crowd. It has slower service.`,
      'B1.1.4': `Mira draws the till’s payment routine as a flowchart and traces it. It asks “card reader ready?” and, if not, waits 5 seconds and asks again, up to three times, before it allows cash. The reader downloads its weekly update on Wednesdays at noon.`
    },
    accuse: {
      q: 'The committee meets in ten minutes. Why is Wednesday’s queue twice as long?',
      options: [
        ['More students buy lunch on Wednesdays.', 'The gate counter shows the same number arriving every day. If arrivals are equal, what else decides a queue’s length?'],
        ['Wednesday’s menu takes longer to cook.', 'Ordering and collecting take the same time all week. Only one of the four steps slows down.'],
        ['The till waits up to three times for a card reader that is busy updating itself every Wednesday lunchtime.', null],
        ['Students take longer to choose on Wednesdays.', 'Choosing is part of ordering, and ordering takes the same time every day. Follow the step that changed.']
      ],
      answer: 2
    },
    finale: {
      all: `<p><b>Case closed.</b> Nobody was being slow. Every Wednesday at noon the card reader fetches its weekly update, and the till’s routine politely waits for it three times, 15 seconds in all, before letting anyone pay cash. Fifteen seconds per customer, across a whole lunch rush, is the difference between a queue of 26 and a queue of 50.</p><p>The first fix costs nothing: move the update to midnight. The second is one changed arrow on a flowchart: if the reader is not ready, take cash straight away. An app was never the answer, and only pinning the problem down, splitting it up, modelling it and tracing it showed why.</p>`,
      sl: `<p>The next Wednesday the queue peaks at 24. The committee chair buys Mira and Bit a celebratory plate of chicken rice. Bit cannot eat it, but appreciates the gesture.</p>`,
      hl: `<p>Mira’s report to the committee is half a page, and the recommendation is one line. The next Wednesday the queue peaks at 24. The chair’s only question is the one Mira hoped for: “What else are we solving that we have never measured?”</p>`
    }
  },

  B2: {
    title: 'The Leaderboard Lie', icon: '🏆',
    premise: {
      sl: `<p>Sunday morning at the Code Studio’s weekend game jam. Mira’s team has built <b>Durian Dash</b>, and twelve testers have been playing since breakfast. The judges arrive at noon. And the leaderboard on the big screen has gone strange.</p><p>Ravi, who scored 9, is in first place. Aisha, with 850, is second. Farah, who scored a spectacular 1000, is near the bottom. “It was fine last night,” wails Bit. Mira pulls up a chair. “Then something changed. Let’s find it before the judges do.”</p>`,
      hl: `<p>Sunday morning at the Code Studio’s weekend game jam. Mira’s team has built <b>Durian Dash</b>, and twelve testers have been playing since breakfast. The judges arrive at noon. And the leaderboard on the big screen has gone strange.</p><p>Ravi, who scored 9, is in first place. Aisha, with 850, is second. Farah, who scored a spectacular 1000, is near the bottom. Mira is the team’s lead programmer, which means the bug is hers whoever wrote it. She does what the best developers she knows do: stops guessing, opens a notebook, and lets the evidence talk.</p>`
    },
    clues: {
      'B2.1.1': `In the debugger’s watch window, Aisha’s score shows as <code>"850"</code>, quotation marks and all. That is a string. A score should be an integer.`,
      'B2.1.2': `Strings are compared one character at a time, from the left. So <code>"9"</code> beats <code>"850"</code>, because the character 9 comes after the character 8, and the comparison stops right there.`,
      'B2.1.3': `No crash, no red error text. Comparing two strings is perfectly legal, so no exception was ever raised. This is a logic error: the program runs happily and is wrong.`,
      'B2.1.4': `One line of a trace table settles it. First comparison of the sort: is <code>"9" &gt; "850"</code>? True. A quick print of the value’s type says string.`,
      'B2.2.1': `The leaderboard is a dynamic list that grows as players finish. All twelve players are in it. Nothing is missing. The data is all there, just in the wrong order.`,
      'B2.2.2': `Each entry on the board is a little list of two things: a name and a score. Entry 0 is <code>["Ravi", "9"]</code>. Even here, tucked inside the list, the score wears quotation marks.`,
      'B2.2.3': `The code editor’s undo history is a stack, with the latest change on top. Top of the stack, 2:14 am: “load scores from file instead of keeping them in memory”. Before that change the board was right.`,
      'B2.2.4': `Finished games enter the board through a queue, first in, first out. The queue delivered all twelve results in the order they finished. The mix-up happens after the queue.`,
      'B2.3.1': `The steps run in this order: read the file, sort the board, then turn scores into numbers for display. The conversion happens, but one step too late. Sequence matters.`,
      'B2.3.2': `The sort makes one decision, over and over: “if this score is greater than that one, swap”. That test does its job faithfully with whatever kind of value it is handed.`,
      'B2.3.3': `The sort’s loops go round exactly the right number of times. Fed a list of real numbers typed in by hand, they sort it perfectly. The loops are innocent.`,
      'B2.3.4': `Because the code is split into functions, each can be tested alone. <code>sort_board()</code> passes. <code>show_board()</code> passes. <code>load_scores()</code> hands back text where numbers were expected.`,
      'B2.4.1': `Twelve players means 66 comparisons for this sort whether the values are text or numbers. The program is not slow. It is quickly and efficiently wrong.`,
      'B2.4.2': `The “find my rank” button uses binary search, and it reports Aisha’s 850 as “not found”. Binary search only works on properly sorted data. This is how a tester first noticed something was off.`,
      'B2.4.3': `A bubble sort traced by hand on <code>"100", "9", "850"</code> gives <code>"100", "850", "9"</code>. That is sorted. Alphabetically.`,
      'B2.4.4': `The recursive “team total” function adds up a team’s scores. For <code>"100"</code> and <code>"9"</code> it returns <code>"1009"</code>. With strings, + means “join together”.`,
      'B2.4.5': `Tracing those recursive calls down to the bottom shows the base case returning <code>""</code>, an empty string, where a 0 should be. Another fingerprint of text standing in for numbers.`,
      'B2.5.1': `The new file, <code>scores.txt</code>, holds lines like <code>Aisha,850</code>. Everything read from a text file arrives as a string, and stays one until the program converts it.`
    },
    accuse: {
      q: 'The judges are on the stairs. What broke the leaderboard?',
      options: [
        ['A tester edited the scores file to put Ravi on top.', 'The file’s scores are honest: Ravi really did score 9. The question is why 9 is being treated as the biggest.'],
        ['Scores read from the file stayed as text, so the sort put them in alphabetical order.', null],
        ['The sorting algorithm has a bug in its loops.', 'The same sort handles real numbers perfectly. Look at what kind of value it was given.'],
        ['The queue dropped some players’ results.', 'All twelve players are on the board. Nothing is missing. It is the order that is wrong.']
      ],
      answer: 1
    },
    finale: {
      all: `<p><b>Case closed.</b> At 2:14 am, somebody (it was Mira) changed the game to load scores from a file. Everything read from a text file arrives as a string, and the conversion to numbers happened one step too late, after the sort. So the board was sorted like words in a dictionary, where “9” comes after “850” and “1000” sits near the front.</p><p>The fix is one line in <code>load_scores()</code>: turn each score into an integer as it is read. No error message would ever have pointed at it. Types, a trace table and testing one function at a time did.</p>`,
      sl: `<p>The board redraws at 11:58 am. Farah, 1000, first place. The judges walk in at noon to a room of people cheering at a list of numbers, and decide not to ask.</p>`,
      hl: `<p>Mira adds a test that fails if any score on the board is not a number, then tells the team exactly what she broke and when. Nobody minds; half of them have a 2 am commit of their own. The board redraws at 11:58 am. Farah, 1000, first place.</p>`
    }
  },

  B3: {
    title: 'The Night Every Pet Went Hungry', icon: '🐾',
    premise: {
      sl: `<p>Mira’s virtual-pet game, <b>Pawprint</b>, has been the pride of Blueprint Village since launch: 1,204 pets, each with its own name, its own moods, its own favourite snack. Then, at 3:00 one morning, every single one of them sent the same message to its owner. <i>“I’m starving!”</i></p><p>By breakfast the village square is full of worried owners. A cat fed at midnight. A dragon fed at 2:55. All starving at 3:00, to the minute. “That’s not 1,204 hungry pets,” says Mira slowly. “That’s one bug. Let’s go and find it.”</p>`,
      hl: `<p>Mira’s virtual-pet game, <b>Pawprint</b>, has been the pride of Blueprint Village since launch: 1,204 pets, each with its own name, its own moods, its own favourite snack. Then, at 3:00 one morning, every single one of them sent the same message to its owner. <i>“I’m starving!”</i></p><p>Mira has run Pawprint as a one-person studio for a year, and last week she rewrote its core into proper classes. Now a cat fed at midnight and a dragon fed at 2:55 are starving at the same minute. She posts a short notice, “We know. We’re on it. Your pets are safe”, and opens the class diagram.</p>`
    },
    clues: {
      'B3.1.1': `Until last week Pawprint kept each pet’s details in separate variables. Then it was rebuilt around a single <code>Pet</code> class. The trouble began the night after the rebuild. With objects, each pet is supposed to carry its own state.`,
      'B3.1.2': `On the UML class diagram, most of Pet’s attributes are written plainly. One is underlined: <u>hunger: int</u>. In UML, underlining an attribute means it is <b>static</b>.`,
      'B3.1.3': `A static attribute has one copy, shared by the whole class. <code>name</code> is an instance attribute, so pets kept their own names. <code>hunger</code> is static, so there is one hunger number for the entire village.`,
      'B3.1.4': `Every hour, each pet’s <code>tick()</code> method adds 1 to hunger. With 1,204 pets adding to the same shared number, it climbs by 1,204 an hour. And the constructor sets hunger to 0, so one new adoption “feeds” every pet in the village.`,
      'B3.1.5': `<code>hunger</code> is private, and the access log shows only Pet’s own methods ever touched it. No player hacked it from outside. Encapsulation held. The class did this to itself.`,
      'B3.2.1': `Cat, Dog and Dragon all inherit from Pet. A static attribute in the parent is shared by every subclass too, which is why not even the dragons were spared.`,
      'B3.2.2': `Each species overrides <code>eat()</code> in its own way: a kitten’s snack takes off 1, a dragon’s feast takes off 5. Polymorphism is working nicely. Every version writes to the same shared number.`,
      'B3.2.3': `<code>Pet</code> is abstract. No plain “pet” object has ever been created. Its static attribute exists anyway, exactly once, because static members belong to the class and need no object.`,
      'B3.2.4': `Each pet has its own Bowl object, created with the pet and deleted with it (composition). The bowls show different fill levels all over the village. Bowls are per pet. Hunger, clearly, is not.`,
      'B3.2.5': `The village clock is a singleton, one shared instance on purpose. Hunger was never meant to be shared. And the observer pattern did its job a little too well: at 3:00 it told all 1,204 owners at once.`
    },
    accuse: {
      q: 'The square is full of worried owners. What happened to Pawprint’s pets?',
      options: [
        ['A player hacked the game and set every pet’s hunger to maximum.', 'The attribute is private and only Pet’s own methods changed it. Nobody outside the class touched it.'],
        ['The feed() method takes away too little hunger.', 'Feeding works: a single adoption even “fed” the whole village. Ask how one pet’s change can reach all the others.'],
        ['The village clock jumped forward by a day.', 'The clock kept perfect time. The hunger number climbed 1,204 times too fast for a different reason.'],
        ['hunger was declared static, so all 1,204 pets share a single hunger number.', null]
      ],
      answer: 3
    },
    finale: {
      all: `<p><b>Case closed.</b> One keyword. In last week’s rebuild, <code>hunger</code> was declared <b>static</b>, so instead of 1,204 pets each carrying a hunger of their own, the whole village shared a single number. Every pet’s hourly tick pushed it up, 1,204 at a time. Every snack pulled it down for everyone. And at 3:00 it crossed the line marked “starving” for all of them at once.</p><p>The fix is to delete one word and let each object own its state. The diagram had been saying so all along, with one small underline.</p>`,
      sl: `<p>Mira ships the fix before lunch, with an apology and a free virtual fish for every pet. By evening the square is quiet, and 1,204 pets are hungry at 1,204 different times, exactly as they should be.</p>`,
      hl: `<p>Mira ships the fix before lunch, then writes the test she wishes she had written first: feed one pet, check that another is unchanged. Her patch notes say what went wrong in one honest sentence. By evening, 1,204 pets are hungry at 1,204 different times, exactly as they should be.</p>`
    }
  },

  B4: {
    title: 'The Night the Catalogue Crawled', icon: '🔭',
    premise: {
      sl: `<p>The Star Observatory’s catalogue answers “have we seen a star this bright before?” in a blink, a thousand times a night. Last night a survey telescope sent over 100,000 newly measured stars. This morning the same question takes minutes. Astronomers are queuing at the terminal with cold tea.</p><p>Nothing crashed. Every answer is still correct. It is just painfully slow. The head astronomer turns to Mira: “You know how this thing is built inside. What did we do to it?”</p>`,
      hl: `<p>The Star Observatory’s catalogue answers “have we seen a star this bright before?” in a blink, a thousand times a night. Last night a survey telescope sent over 100,000 newly measured stars. This morning the same question takes minutes. Astronomers are queuing at the terminal with cold tea.</p><p>Nothing crashed. Every answer is still correct. It is just painfully slow. Mira is the observatory’s newest software engineer, and the head astronomer treats her as one: “You know how this is built inside. Tell me what we did to it, and how we never do it again.”</p>`
    },
    clues: {
      'B4.1.1': `The catalogue is an abstract data type: it promises insert, search and list-in-order. It promises what you get, not how fast you get it. The interface is unchanged and the answers are right. Only the speed has gone.`,
      'B4.1.2': `Mira times lookups against the number of stars stored. The points make a straight line: twice the stars, twice the wait. That is how a linked list behaves. But the catalogue is supposed to be a tree.`,
      'B4.1.3': `Following the pointers from the root, every node has an empty left pointer and exactly one pointer to the right. Next, next, next. It is a tree in name and a singly linked list in shape.`,
      'B4.1.4': `In a binary search tree, the order of arrival decides the shape. The survey file was sorted by brightness, dimmest first, so each new star went to the right of the one before. A tidy tree of 100,000 would be about 17 levels deep. This one is 100,000 deep.`,
      'B4.1.5': `Putting last night’s star ids into a set gives 100,000 members from 100,000 arrivals. No duplicates. The catalogue is not clogged with copies.`,
      'B4.1.6': `Looking a star up by <i>name</i> uses a hash table, and that stayed instant all night. A hash function does not care what order things arrive in. Only the by-brightness tree was hurt.`
    },
    accuse: {
      q: 'The astronomers’ tea is going cold. What slowed the catalogue?',
      options: [
        ['The stars arrived already sorted, which stretched the search tree into one long chain.', null],
        ['100,000 new stars were simply too many for the computer’s memory.', 'Memory is fine, and lookups by name are still instant. The slowdown is in one structure only. What shape is it now?'],
        ['The upload was full of duplicate stars.', 'The set check found no duplicates at all. Look at the order the stars arrived in.'],
        ['Too many stars collided in the hash table.', 'The hash table is the part still running at full speed. The slow searches go through the tree.']
      ],
      answer: 0
    },
    finale: {
      all: `<p><b>Case closed.</b> A binary search tree is only fast when it is bushy. The survey sent its stars sorted from dimmest to brightest, so each one was hung to the right of the last, and the tree grew into a chain 100,000 links long. Every search now walks the chain: correct, and hopelessly slow.</p><p>Two cures. The quick one: shuffle a batch before inserting it. The proper one: use a self-balancing tree that tidies itself after every insert. That is not exotic. When the Linux kernel gained its CFS scheduler in version 2.6.23, it kept the tasks waiting to run in a red-black tree, a self-balancing tree, for exactly this reason.</p>`,
      sl: `<p>Rebuilt and balanced, the catalogue answers in a blink again. Someone finally makes fresh tea.</p>`,
      hl: `<p>Mira rebuilds the index as a balanced tree and adds a check to the upload script that reports the tree’s height after every batch. Seventeen, says the log that night. The head astronomer forwards it to the whole team with one word: “Good.”</p>`
    }
  }
};
