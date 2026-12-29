# Mira's Code Quest: site plan

An interactive discovery-learning journey through the **IB Diploma Computer Science syllabus (first assessment 2027)**,
told through the adventures of **Mira**, an aspiring young computer scientist, and **Bit**, her pocket robot sidekick.

## 1. Sources and how they were used

| Source | Use |
|---|---|
| `dp_comp_sci_subjectbrief_en.pdf` (first assessment 2027) | Course structure: Theme A (A1–A4) and Theme B (B1–B4), SL/HL hours, B4 HL only, Python **or** Java. |
| `computer-science---higher-level.pdf`, `computer-science---standard-level.pdf` (first assessment 2014) | Read only to **exclude** retired content: Topic 1 System fundamentals (SDLC, change management, legacy systems), Topic 6 Resource management as a stand-alone topic, Topic 7 Control in the old form, Options A–D (Modelling & simulation, Web science), IB pseudocode, the old Paper 3 style. |
| `learner-profile-en.pdf` | Ten attributes drive the "Reflect" moments, the Learner Profile constellation, and the tone (curious, caring, risk-taking, balanced, reflective). |
| Transcribed textbook modules A1–B4 (Google Docs / page transcripts) | Coverage checklist: every syllabus understanding and HL (`[AHL]`) marker. Explanations are **rewritten** in a casual story voice; only standard, widely accepted definitions stay close to common wording. |

## 2. Story and voice

* Each module is a **land** on Mira's map. Each subtopic is a **quest**, and each syllabus understanding is a **case** Mira and Bit investigate.
* Every case follows a detective loop, with the order and widgets varied so it never feels the same twice:
  1. **The case**: an authentic real-world situation (hawker-centre ordering kiosk, MRT signalling, a hospital scan, a school library, a game studio, a climate sensor…).
  2. **Investigate**: short, friendly explanation with diagrams, key terms and "Bit's tip" asides.
  3. **Try it**: a hands-on activity (simulators, puzzles, code runners, SQL sandbox, sorting games…).
  4. **Reflect**: a Learner Profile prompt saved to the learner's private journal.
* **Mistakes become wisdom.** A wrong answer is never a dead end: the explanation is saved as a *wisdom gem* in the learner's **Wisdom Book**. Successes trigger celebrations.
* No exam-style assessment. Checks are "test your hunch" moments with unlimited retries.

## 3. Lands, colours and HL marking

| Module | Land | Colour |
|---|---|---|
| A1 Computer fundamentals | Silicon Workshop | Coral `#FF6B6B` |
| A2 Networks | Packet Archipelago | Sky blue `#3A9BFF` |
| A3 Databases | The Living Library | Teal `#14B8A6` |
| A4 Machine learning | The Learning Greenhouse | Purple `#9B5DE5` |
| B1 Computational thinking | Thinker's Tower | Amber `#F59E0B` |
| B2 Programming | The Code Studio | Pink `#EC4899` |
| B3 Object-oriented programming | Blueprint Village | Green `#22C55E` |
| B4 Abstract data types (HL) | Star Observatory | Indigo `#6366F1` |

* HL-only quests and cases carry a gold **HL** badge everywhere (home cards, module map, case headers).
* A **My path: SL / HL** switch lets SL learners hide or dim HL material; HL learners see everything.

## 4. Site structure

```
index.html            Home: hero, 8 colour-coded module cards with HL markers and progress rings
module.html?m=A1      Land map: quests, cases, HL badges, progress, reset-module
lesson.html?q=A1.1    Quest page: the cases with activities, sticky case navigator
journey.html          My journey: overall progress, Wisdom Book, journal, Learner Profile constellation, resets
css/style.css         Design system (responsive, portrait/landscape, light theme, reduced-motion aware)
js/core.js            Progress store (localStorage), path switch, resets, celebrations, analytics events
js/widgets.js         Generic activities (quiz, order, match, sort-into-bins, fill-in, predict-reveal, reflect)
js/sims-*.js          Topic simulators (binary, logic gates, FDE cycle, scheduler, packets, routing, SQL, k-NN, k-means…)
js/runners.js         Python (Pyodide) and Java (TeaVM, CheerpJ as fallback) code runners
content/*.js          Module content as data (cases → blocks)
img/                  Canva illustrations
java/tools.jar        javac for in-browser Java compilation (OpenJDK, from Leaning Technologies' JavaFiddle)
```

## 5. Progress and resets

* Everything is stored only in the browser (`localStorage`), no login.
* Every activity has an id `case:activity`. Completion, journal entries and wisdom gems are stored per id.
* Reset options: one activity (↺ on the activity), one case, one module, or the whole site (journey page).

## 6. Code runners

* **Python**: Pyodide (WebAssembly CPython) loaded on demand the first time a learner presses Run.
* **Java**: TeaVM (`lib/teavm`, see its README), all on this site. On older browsers, CheerpJ 5 JVM; source is compiled with `javac` from `tools.jar` and then run, all in the browser.
* Every program example is offered in both languages where the syllabus requires construction or tracing.

## 7. Analytics

GoatCounter (`ibcssg.goatcounter.com`) counts page views plus light events (activity completed, module reset). No personal data.
