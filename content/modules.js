/* Syllabus map: IB DP Computer Science, first assessment 2027.
   hl:true marks Additional Higher Level (AHL) material. */
window.MODULES = [
  { id: 'A1', theme: 'A', title: 'Computer fundamentals', land: 'Silicon Workshop', color: '#FF6B6B', dark: '#aa4747', soft: '#FFE3E3', emoji: '🔧',
    question: 'What really happens inside a computer when you tap "Play"?',
    quests: [
      { id: 'A1.1', title: 'Computer hardware and operation', cases: [
        ['A1.1.1', 'The CPU crew: components, registers and buses'],
        ['A1.1.2', 'The GPU: a stadium full of tiny painters'],
        ['A1.1.3', 'CPU vs GPU: two very different brains', 1],
        ['A1.1.4', 'Primary memory: registers, cache, RAM and ROM'],
        ['A1.1.5', 'The fetch, decode and execute cycle'],
        ['A1.1.6', 'Pipelining in multi-core processors', 1],
        ['A1.1.7', 'Secondary storage: where data sleeps'],
        ['A1.1.8', 'Compression: packing a suitcase smartly'],
        ['A1.1.9', 'Cloud services: SaaS, PaaS and IaaS'] ] },
      { id: 'A1.2', title: 'Data representation and computer logic', cases: [
        ['A1.2.1', 'Binary and hexadecimal: the secret number codes'],
        ['A1.2.2', 'How binary stores text, images, sound and video'],
        ['A1.2.3', 'Logic gates: tiny decision makers'],
        ['A1.2.4', 'Truth tables and simplifying logic'],
        ['A1.2.5', 'Building logic diagrams'] ] },
      { id: 'A1.3', title: 'Operating systems and control systems', cases: [
        ['A1.3.1', 'The operating system: the computer’s stage manager'],
        ['A1.3.2', 'What an operating system does all day'],
        ['A1.3.3', 'Scheduling: who gets the CPU next?'],
        ['A1.3.4', 'Polling or interrupts?'],
        ['A1.3.5', 'Multitasking, resource contention and deadlock', 1],
        ['A1.3.6', 'Control system components', 1],
        ['A1.3.7', 'Control systems in the real world', 1] ] },
      { id: 'A1.4', title: 'Translation', hl: 1, cases: [
        ['A1.4.1', 'Interpreters, compilers, JIT and bytecode', 1] ] }
    ] },
  { id: 'A2', theme: 'A', title: 'Networks', land: 'Packet Archipelago', color: '#3A9BFF', dark: '#286aaf', soft: '#DDEEFF', emoji: '🛰️',
    question: 'How does a message cross the planet in less than a blink?',
    quests: [
      { id: 'A2.1', title: 'Network fundamentals', cases: [
        ['A2.1.1', 'LAN, WAN, PAN and VPN'],
        ['A2.1.2', 'Modern digital infrastructure'],
        ['A2.1.3', 'Network devices and what they do'],
        ['A2.1.4', 'Protocols: TCP, UDP, HTTP, HTTPS and DHCP'],
        ['A2.1.5', 'The TCP/IP model, layer by layer', 1] ] },
      { id: 'A2.2', title: 'Network architecture', cases: [
        ['A2.2.1', 'Topologies: star, mesh and hybrid'],
        ['A2.2.2', 'Servers: DNS, DHCP, file, mail, proxy and web', 1],
        ['A2.2.3', 'Client–server vs peer-to-peer'],
        ['A2.2.4', 'Network segmentation: subnets, VLANs and CIDR'] ] },
      { id: 'A2.3', title: 'Data transmission', cases: [
        ['A2.3.1', 'IP addresses: v4, v6, public, private, static, dynamic, NAT'],
        ['A2.3.2', 'Transmission media: fibre, copper and wireless'],
        ['A2.3.3', 'Packet switching'],
        ['A2.3.4', 'Static and dynamic routing', 1] ] },
      { id: 'A2.4', title: 'Network security', cases: [
        ['A2.4.1', 'Firewalls and NAT'],
        ['A2.4.2', 'Common network vulnerabilities', 1],
        ['A2.4.3', 'Countermeasures', 1],
        ['A2.4.4', 'Encryption and digital certificates'] ] }
    ] },
  { id: 'A3', theme: 'A', title: 'Databases', land: 'The Living Library', color: '#14B8A6', dark: '#0d776b', soft: '#D5F5F0', emoji: '📚',
    question: 'How can millions of records stay organized, correct and quick to find?',
    quests: [
      { id: 'A3.1', title: 'Database fundamentals', cases: [
        ['A3.1.1', 'Relational databases: features, benefits and limits'] ] },
      { id: 'A3.2', title: 'Database design', cases: [
        ['A3.2.1', 'Schemas: conceptual, logical and physical'],
        ['A3.2.2', 'Entity relationship diagrams'],
        ['A3.2.3', 'Data types'],
        ['A3.2.4', 'Building tables with keys'],
        ['A3.2.5', 'Normal forms: 1NF, 2NF and 3NF'],
        ['A3.2.6', 'Normalizing a real database to 3NF'],
        ['A3.2.7', 'When to denormalize'] ] },
      { id: 'A3.3', title: 'Database programming', cases: [
        ['A3.3.1', 'SQL’s languages: DDL, DML, DCL and TCL'],
        ['A3.3.2', 'Querying two tables'],
        ['A3.3.3', 'Updating data with SQL'],
        ['A3.3.4', 'Aggregate functions', 1],
        ['A3.3.5', 'Database views', 1],
        ['A3.3.6', 'Transactions and ACID', 1] ] },
      { id: 'A3.4', title: 'Alternative databases and data warehouses', hl: 1, cases: [
        ['A3.4.1', 'Beyond relational: NoSQL, cloud, spatial, in-memory', 1],
        ['A3.4.2', 'Data warehouses', 1],
        ['A3.4.3', 'OLAP and data mining', 1],
        ['A3.4.4', 'Distributed databases', 1] ] }
    ] },
  { id: 'A4', theme: 'A', title: 'Machine learning', land: 'The Learning Greenhouse', color: '#9B5DE5', dark: '#7f4cbb', soft: '#EEE3FB', emoji: '🌱',
    question: 'How can a machine learn from examples, and how do we keep it fair?',
    quests: [
      { id: 'A4.1', title: 'Machine learning fundamentals', cases: [
        ['A4.1.1', 'Types of machine learning in the real world'],
        ['A4.1.2', 'Hardware for machine learning'] ] },
      { id: 'A4.2', title: 'Data preprocessing', hl: 1, cases: [
        ['A4.2.1', 'Data cleaning', 1],
        ['A4.2.2', 'Feature selection', 1],
        ['A4.2.3', 'Dimensionality reduction', 1] ] },
      { id: 'A4.3', title: 'Machine learning approaches', hl: 1, cases: [
        ['A4.3.1', 'Linear regression', 1],
        ['A4.3.2', 'Classification: k-NN and decision trees', 1],
        ['A4.3.3', 'Evaluation metrics and hyperparameter tuning', 1],
        ['A4.3.4', 'Clustering', 1],
        ['A4.3.5', 'Association rules', 1],
        ['A4.3.6', 'Reinforcement learning', 1],
        ['A4.3.7', 'Genetic algorithms', 1],
        ['A4.3.8', 'Artificial neural networks', 1],
        ['A4.3.9', 'Convolutional neural networks', 1],
        ['A4.3.10', 'Choosing and comparing models', 1] ] },
      { id: 'A4.4', title: 'Ethical considerations', cases: [
        ['A4.4.1', 'Ethics of machine learning'],
        ['A4.4.2', 'Living with everyday technology'] ] }
    ] },
  { id: 'B1', theme: 'B', title: 'Computational thinking', land: "Thinker's Tower", color: '#F59E0B', dark: '#976106', soft: '#FEF0D2', emoji: '🧩',
    question: 'How do computer scientists turn a messy problem into a clear plan?',
    quests: [
      { id: 'B1.1', title: 'Approaches to computational thinking', cases: [
        ['B1.1.1', 'Writing a problem specification'],
        ['B1.1.2', 'The four big ideas of computational thinking'],
        ['B1.1.3', 'Computational thinking in action'],
        ['B1.1.4', 'Tracing flowcharts'] ] }
    ] },
  { id: 'B2', theme: 'B', title: 'Programming', land: 'The Code Studio', color: '#EC4899', dark: '#b33674', soft: '#FCE1EF', emoji: '💻',
    question: 'How do we write programs that are correct, clear and efficient?',
    quests: [
      { id: 'B2.1', title: 'Programming fundamentals', cases: [
        ['B2.1.1', 'Variables, data types and scope'],
        ['B2.1.2', 'Slicing and dicing strings'],
        ['B2.1.3', 'Handling exceptions'],
        ['B2.1.4', 'Debugging like a detective'] ] },
      { id: 'B2.2', title: 'Data structures', cases: [
        ['B2.2.1', 'Static vs dynamic data structures'],
        ['B2.2.2', 'Arrays and lists (1D and 2D)'],
        ['B2.2.3', 'Stacks: last in, first out'],
        ['B2.2.4', 'Queues: first in, first out'] ] },
      { id: 'B2.3', title: 'Programming constructs', cases: [
        ['B2.3.1', 'Sequence'],
        ['B2.3.2', 'Selection'],
        ['B2.3.3', 'Loops'],
        ['B2.3.4', 'Functions and modularization'] ] },
      { id: 'B2.4', title: 'Programming algorithms', cases: [
        ['B2.4.1', 'Big O: how algorithms scale'],
        ['B2.4.2', 'Linear and binary search'],
        ['B2.4.3', 'Bubble sort and selection sort'],
        ['B2.4.4', 'Recursion: functions that call themselves', 1],
        ['B2.4.5', 'Tracing recursive algorithms', 1] ] },
      { id: 'B2.5', title: 'File processing', cases: [
        ['B2.5.1', 'Reading and writing files'] ] }
    ] },
  { id: 'B3', theme: 'B', title: 'Object-oriented programming', land: 'Blueprint Village', color: '#22C55E', dark: '#157c3b', soft: '#DCF7E6', emoji: '🧸',
    question: 'Can we model the world as objects that work together?',
    quests: [
      { id: 'B3.1', title: 'Fundamentals of OOP for a single class', cases: [
        ['B3.1.1', 'Why objects? Weighing up OOP'],
        ['B3.1.2', 'Designing classes with UML'],
        ['B3.1.3', 'Static vs instance members'],
        ['B3.1.4', 'Defining classes and creating objects'],
        ['B3.1.5', 'Encapsulation and information hiding'] ] },
      { id: 'B3.2', title: 'Fundamentals of OOP for multiple classes', hl: 1, cases: [
        ['B3.2.1', 'Inheritance', 1],
        ['B3.2.2', 'Polymorphism', 1],
        ['B3.2.3', 'Abstraction and abstract classes', 1],
        ['B3.2.4', 'Composition and aggregation', 1],
        ['B3.2.5', 'Design patterns: singleton, factory, observer', 1] ] }
    ] },
  { id: 'B4', theme: 'B', title: 'Abstract data types', land: 'Star Observatory', color: '#6366F1', dark: '#5456cc', soft: '#E3E4FD', emoji: '🔭', hl: 1,
    question: 'How do we design data structures that fit the problem perfectly?',
    quests: [
      { id: 'B4.1', title: 'Fundamentals of abstract data types', hl: 1, cases: [
        ['B4.1.1', 'What makes an ADT?', 1],
        ['B4.1.2', 'Evaluating linked lists', 1],
        ['B4.1.3', 'Singly, doubly and circular linked lists', 1],
        ['B4.1.4', 'Binary search trees', 1],
        ['B4.1.5', 'Sets', 1],
        ['B4.1.6', 'Hash tables and core ADT principles', 1] ] }
    ] }
];

window.LEARNER_PROFILE = {
  inquirer:      { name: 'Inquirer',      icon: '🔍', blurb: 'curious, asks questions, loves finding out' },
  knowledgeable: { name: 'Knowledgeable', icon: '📖', blurb: 'connects ideas across subjects and the world' },
  thinker:       { name: 'Thinker',       icon: '🧠', blurb: 'thinks critically and creatively, decides wisely' },
  communicator:  { name: 'Communicator',  icon: '💬', blurb: 'explains ideas clearly and listens to others' },
  principled:    { name: 'Principled',    icon: '⚖️', blurb: 'acts with integrity, fairness and honesty' },
  openminded:    { name: 'Open-minded',   icon: '🌏', blurb: 'values other perspectives and cultures' },
  caring:        { name: 'Caring',        icon: '💖', blurb: 'shows empathy and makes a positive difference' },
  risktaker:     { name: 'Risk-taker',    icon: '🚀', blurb: 'tries new things bravely and bounces back' },
  balanced:      { name: 'Balanced',      icon: '🌿', blurb: 'looks after mind, body and well-being' },
  reflective:    { name: 'Reflective',    icon: '🪞', blurb: 'thinks about own learning and grows from it' }
};
