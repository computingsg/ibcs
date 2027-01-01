/* A3 Databases: The Living Library */
const LIB_DB = `
CREATE TABLE Student (student_id INTEGER PRIMARY KEY, name TEXT NOT NULL, grade INTEGER, house TEXT);
CREATE TABLE Book (book_id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT, genre TEXT, year INTEGER, copies INTEGER DEFAULT 1);
CREATE TABLE Loan (loan_id INTEGER PRIMARY KEY, student_id INTEGER REFERENCES Student(student_id), book_id INTEGER REFERENCES Book(book_id), loan_date TEXT, due_date TEXT, returned INTEGER DEFAULT 0);
INSERT INTO Student VALUES (1,'Mira Tan',11,'Phoenix'),(2,'Arjun Nair',11,'Dragon'),(3,'Siti Rahman',12,'Phoenix'),(4,'Diego Lopez',12,'Tiger'),(5,'Mei Ling Goh',11,'Tiger'),(6,'Kwame Mensah',12,'Dragon'),(7,'Aiko Sato',11,'Phoenix');
INSERT INTO Book VALUES (1,'The Code Breaker','Walter Isaacson','Science',2021,2),(2,'Hello World','Hannah Fry','Science',2018,3),(3,'Klara and the Sun','Kazuo Ishiguro','Fiction',2021,2),(4,'The Midnight Library','Matt Haig','Fiction',2020,4),(5,'Invisible Women','Caroline Criado Perez','Society',2019,1),(6,'Weapons of Math Destruction','Cathy O''Neil','Society',2016,2),(7,'The Pragmatic Programmer','Hunt and Thomas','Computing',1999,1),(8,'Python Crash Course','Eric Matthes','Computing',2019,3);
INSERT INTO Loan VALUES (1,1,2,'2026-11-02','2026-11-16',1),(2,1,6,'2026-11-20','2026-12-04',0),(3,2,8,'2026-11-05','2026-11-19',1),(4,3,4,'2026-11-28','2026-12-12',0),(5,4,7,'2026-10-15','2026-10-29',0),(6,5,3,'2026-12-01','2026-12-15',0),(7,6,1,'2026-11-11','2026-11-25',1),(8,2,6,'2026-12-03','2026-12-17',0),(9,7,8,'2026-12-05','2026-12-19',0),(10,1,8,'2026-12-10','2026-12-24',0);
`;

/* Extra rows for the second check of a query (see `more` in the SQL sandbox): a one-book genre, a third Computing book, a new Phoenix student, a different house order, and a loan due yesterday (18 December), which a cut-off one day too early would miss. */
const LIB_MORE = `
INSERT INTO Student VALUES (8,'Lena Fischer',12,'Phoenix'),(9,'Omar Haddad',11,'Tiger');
INSERT INTO Book VALUES (11,'Sapiens','Yuval Noah Harari','History',2014,2),(12,'Algorithms to Live By','Christian and Griffiths','Computing',2016,1);
INSERT INTO Loan VALUES (11,8,6,'2026-11-21','2026-12-05',0),(12,8,11,'2026-11-30','2026-12-14',0),(13,9,11,'2026-12-12','2026-12-26',0),(14,3,1,'2026-11-01','2026-11-15',1),(15,9,2,'2026-11-02','2026-11-16',1),(16,1,4,'2026-12-04','2026-12-18',0);
`;

/* ===================== A3.1 Database fundamentals ===================== */
CASE('A3.1.1', [
  story(`<p>The school library still runs on one giant spreadsheet. Mira finds the same student typed three different ways (“Mira Tan”, “Tan Mira”, “M. Tan”), a book marked “returned” and “overdue” at the same time, and Bit accidentally deleting a row that held the only record of a book. “Case number one,” says Bit, “is <em>why spreadsheets break</em>.”</p>`),
  clue('Why not one giant table?', `<p>A single table holding everything is called a <b>flat file</b>. It feels simple, until it grows. The library spreadsheet shows the three classic ways it bites:</p><ul><li><b>Copies drift apart.</b> The same student is typed on every loan row, so sooner or later two rows disagree. Which one is right?</li><li><b>Space gets eaten.</b> A form teacher’s name repeated on 400 rows is 399 copies too many.</li><li><b>Tidying up becomes a hunt.</b> To remove one student you must track down every row that mentions them, and missing one leaves a ghost behind.</li></ul><p>The more rows you add, the worse all three get. The fix is to split the data into several smaller tables, one per kind of thing (each is called an <b>entity</b>), and link them. That is the big idea of this whole land.</p>`),
  `<p>A <span class="keyterm">relational database</span> stores data in <b>tables</b> (relations) of rows and columns, linked to each other through shared key values. A <b>database management system (DBMS)</b> such as MySQL, PostgreSQL or SQLite manages the data, enforces rules and answers queries.</p>`,
  terms([
    ['Table (relation)', 'Holds data about one kind of thing (entity), e.g. Student.'],
    ['Record (row, tuple)', 'One item, e.g. one particular student.'],
    ['Field (column, attribute)', 'One property, e.g. name or grade.'],
    ['Primary key', 'A field (or fields) whose value uniquely identifies each record, e.g. student_id.'],
    ['Foreign key', 'A field in one table that refers to the primary key of another table, creating a relationship.'],
    ['Composite key', 'A primary key made of two or more fields together.'],
    ['Concatenated key', 'A key you build by gluing pieces of several fields into one value, e.g. the first three letters of a surname plus a date of birth: RAH20100412.'],
    ['Candidate key', 'Any field (or set of fields) that could serve as the primary key.'],
    ['Relationship', 'A link between tables: one-to-one, one-to-many or many-to-many.']
  ]),
  panels([
    ['✅ Benefits', '<ul><li><b>Less duplication and redundancy:</b> each fact is stored once and pointed to with keys</li><li><b>Consistency and integrity:</b> one copy can’t disagree with itself, and rules (keys, constraints) block invalid data</li><li><b>Easy retrieval:</b> ask almost any question with SQL</li><li><b>Concurrency:</b> many people can use it at the same moment, safely</li><li><b>Reliable transactions:</b> built-in checks make sure a half-finished change never sticks (you’ll meet these in the transactions quest)</li><li><b>Security:</b> permissions per user and per table</li><li><b>Scales far better than a flat file</b></li><li><b>A huge community:</b> fifty years of tools, guides and people who can help</li></ul>'],
    ['⚠️ Limitations', '<ul><li><b>Design is hard work:</b> lots of tables and links to plan up front</li><li><b>Rigid schema:</b> every row must fit the agreed columns and types, so changing shape later is painful</li><li><b>Unstructured data:</b> photos, voice notes and free-form posts don’t sit neatly in rows</li><li><b>Tree-shaped data:</b> deep hierarchies (folders inside folders, replies to replies) are slow to walk through</li><li><b>Very big data:</b> not the best fit for giant data sets that are mined for patterns</li><li><b>Object mismatch:</b> programs think in objects, tables think in rows, and translating between the two takes effort (the “object-relational impedance mismatch”)</li></ul>']
  ]),
  { w: 'match', id: 'm1', title: 'Database vocabulary', pairs: [['student_id in the Student table', 'Primary key'], ['student_id in the Loan table', 'Foreign key'], ['One row describing Siti Rahman', 'Record'], ['The “house” column', 'Field'], ['(student_id, book_id, loan_date) used together as the key', 'Composite key']], why: 'Keys are the glue. A primary key names exactly one record, and a foreign key points at that record from another table.' },
  world(`<p><b>Tap, tap, database.</b> Each time you tap a transport card on a bus reader, a new row lands in a table of trips: which card, which stop, what time. Your card is one row in a table of cards. The fare is worked out by linking the two. Millions of taps a day, and the totals still have to be right to the cent.</p>`),
  { w: 'bins', id: 'b1', title: 'Good fit or weak spot?', q: 'Would a relational database be comfortable with each job?', bins: ['Relational shines', 'Relational struggles'], items: [
    ['A canteen’s cashless payments, where every cent must add up', 0, 'Exact, rule-checked transactions are what relational databases do best.'],
    ['Millions of photos and voice notes with no fixed structure', 1, 'Unstructured data doesn’t fit neatly into rows and columns.'],
    ['Class lists, timetables and attendance that all link together', 0, 'Structured data with clear relationships is the natural home of tables and keys.'],
    ['A comment thread where replies nest 30 levels deep', 1, 'Deep tree-shaped data needs join after join to walk through.'],
    ['Fifty office staff editing student records at the same time', 0, 'Concurrency control lets many users work at once without trampling each other.'],
    ['A start-up whose data changes shape every single week', 1, 'A rigid schema has to be redesigned whenever the shape of the data changes.']],
    why: 'Tidy, linked, must-be-correct data is home turf. Shapeless, deeply nested or constantly changing data is where the relational model starts to creak.' },
  { w: 'sql', id: 's1', title: 'Your first look inside', q: 'This is the library database you’ll investigate in this land. Press <b>Run SQL</b> to see all students, then try changing <code>Student</code> to <code>Book</code> or <code>Loan</code>.', setup: LIB_DB, start: 'SELECT * FROM Student;' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Name three organizations whose databases hold information about you. What would happen if that data were inconsistent?' }
]);

/* ===================== A3.2 Database design ===================== */
CASE('A3.2.1', [
  story(`<p>Before rebuilding the library system, the librarian, a developer and the principal each want to “see the design”. Mira realizes they need three different views of the same database. Bit: “That’s exactly what schemas are for.”</p>`),
  `<p>A <span class="keyterm">schema</span> is the blueprint of a database: its entities (tables), attributes (fields), relationships and constraints, but <b>not</b> the actual data. There are three levels:</p>`,
  table(['Schema', 'Describes', 'Audience', 'Library example'], [
    ['<b>Conceptual</b>', 'The big picture: what entities exist and how they relate, independent of any technology', 'Stakeholders, users', '“Students borrow Books; each Loan links one Student to one Book.”'],
    ['<b>Logical</b>', 'The attributes of every entity, plus the primary and foreign keys that link them. No storage details yet', 'Designers, developers, administrators', 'Student(<u>student_id</u>, name, grade, house), Loan(<u>loan_id</u>, student_id FK, book_id FK, …)'],
    ['<b>Physical</b>', 'Exactly how it is built and stored in one particular DBMS: data types, files, indexes, partitions', 'Developers, database administrators', 'student_id INT, name VARCHAR(80); Loan stored with an index on due_date']
  ]),
  { w: 'bins', id: 'b1', title: 'Which schema level?', bins: ['Conceptual', 'Logical', 'Physical'], items: [
    ['A diagram showing “Teacher teaches Class”', 0, 'Only entities and how they relate: the big-picture level.'],
    ['Book(book_id PK, title, author_id FK)', 1, 'Attributes and keys are listed, but nothing about storage.'],
    ['An index on Loan.due_date to speed up overdue searches', 2, 'An index is a storage-and-speed decision.'],
    ['Data stored across two SSDs in partitions by year', 2, 'Where the bytes actually live is as physical as it gets.'],
    ['Deciding that each loan has exactly one book', 0, 'A rule about how two entities relate, with no table details yet.'],
    ['name is VARCHAR(80) and grade is INT in MySQL', 2, 'Exact data types for one particular DBMS belong to the physical level.']],
    why: 'Think of three zoom levels. Conceptual: what exists and how it connects. Logical: attributes and keys. Physical: types, indexes and storage.' },
  { w: 'predict', id: 'p1', title: 'What has to be redrawn?', q: 'The library’s database is moved from a spinning hard disk to SSDs, and an index is added so that overdue searches run faster. The list of tables stays exactly the same, and so does everyone’s idea of what the library stores. Which schemas have to be redrawn?', options: ['All three: conceptual, logical and physical', 'The logical and the physical', 'Only the physical schema', 'None of them'], answer: 2, test: 'Check each level',
    result: table(['Level', 'What it describes', 'After the move'], [['Conceptual', 'The things the library cares about and how they relate', 'Unchanged'], ['Logical', 'Tables, columns and keys', 'Unchanged'], ['Physical', 'How and where the data is stored, and its indexes', '<b>Redrawn</b>']]),
    why: 'This is what the three levels are for. Storage decisions live in the physical schema, so they can change without disturbing the table design or anyone’s picture of the data. The idea is called data independence.' },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Why would showing the physical schema to the principal be a bad idea? How does each level help a different audience?' }
]);

CASE('A3.2.2', [
  story(`<p>Mira sketches the library on a whiteboard: boxes for things, lines for links, little symbols on the ends. Bit calls it an <b>ERD</b> and says the symbols tell a story: “One student can have many loans. Each loan belongs to exactly one student.”</p>`),
  `<p>An <span class="keyterm">entity relationship diagram (ERD)</span> shows entities (as boxes), their attributes, and the relationships between them, including <b>cardinality</b> (one-to-one, one-to-many, many-to-many) and <b>modality</b> (also called optionality): is the link <b>mandatory</b> (there must be a related record) or <b>optional</b> (there might be none)?</p>`,
  fig(`<svg viewBox="0 0 820 215" role="img" aria-label="ERD: Student one-to-many Loan many-to-one Book">
  ${[['Student', 20, ['🔑 student_id', 'name', 'grade', 'house']], ['Loan', 330, ['🔑 loan_id', '🔗 student_id (FK)', '🔗 book_id (FK)', 'loan_date', 'due_date', 'returned']], ['Book', 640, ['🔑 book_id', 'title', 'author', 'genre', 'year']]].map(([n, x, fs]) => `<rect x="${x}" y="20" width="160" height="${40 + fs.length * 26}" rx="12" fill="#fff" stroke="#14B8A6" stroke-width="3"/><rect x="${x}" y="20" width="160" height="36" rx="12" fill="#14B8A6"/><text x="${x + 80}" y="44" text-anchor="middle" fill="#fff" font-weight="900">${n}</text>${fs.map((f, i) => `<text x="${x + 12}" y="${78 + i * 26}" font-size="13">${f}</text>`).join('')}`).join('')}
  <line x1="180" y1="110" x2="330" y2="110" stroke="#24213a" stroke-width="2.5"/><line x1="190" y1="100" x2="190" y2="120" stroke="#24213a" stroke-width="2.5"/><line x1="198" y1="100" x2="198" y2="120" stroke="#24213a" stroke-width="2.5"/><path d="M330 100 L314 110 L330 120" fill="none" stroke="#24213a" stroke-width="2.5"/><circle cx="306" cy="110" r="5" fill="#fff" stroke="#24213a" stroke-width="2"/>
  <line x1="490" y1="110" x2="640" y2="110" stroke="#24213a" stroke-width="2.5"/><path d="M490 100 L506 110 L490 120" fill="none" stroke="#24213a" stroke-width="2.5"/><line x1="630" y1="100" x2="630" y2="120" stroke="#24213a" stroke-width="2.5"/><line x1="622" y1="100" x2="622" y2="120" stroke="#24213a" stroke-width="2.5"/>
  <g font-size="12" text-anchor="middle" fill="#4a4566"><text x="255" y="82">one student :</text><text x="255" y="97">zero or many loans</text><text x="565" y="82">many loans :</text><text x="565" y="97">one book</text></g>
  </svg>`, 'Crow’s foot notation: || means exactly one, the crow’s foot means many, ○ means optional (zero allowed).'),
  clue('Taming many-to-many', `<p>Students borrow many books and books are borrowed by many students: a <b>many-to-many</b> relationship. Relational databases can’t store that directly, so we add a <b>link (junction) entity</b>, here <b>Loan</b>, which turns it into two one-to-many relationships. Bonus: the link table can store facts about the relationship itself, like loan dates.</p>`),
  { w: 'bins', id: 'b1', title: 'Spot the cardinality', bins: ['One-to-one', 'One-to-many', 'Many-to-many'], items: [
    ['School ↔ its current principal', 0, 'One school has one principal, and that principal leads one school.'],
    ['Form teacher ↔ students in their form class', 1, 'One teacher looks after many students, but each student has one form teacher.'],
    ['Students ↔ CCAs (clubs)', 2, 'A student can join several clubs, and each club has many students.'],
    ['Customer ↔ orders at a hawker stall app', 1, 'One customer places many orders; each order belongs to one customer.'],
    ['Person ↔ passport (current)', 0, 'One current passport per person, one person per passport.'],
    ['Songs ↔ playlists', 2, 'A song can sit in many playlists, and a playlist holds many songs.']],
    why: 'Ask the question in both directions: “how many B can one A have?” and “how many A can one B have?”' },
  { w: 'quiz', id: 'q1', title: 'Must it exist?', q: 'Every loan must belong to a student, but a brand-new student hasn’t borrowed anything yet. Which statement gets the modality right?', options: ['A student is mandatory for a loan; a loan is optional for a student', 'A loan is mandatory for a student; a student is optional for a loan', 'Both sides are mandatory', 'Both sides are optional'], answer: 0,
    hints: [null, 'Flip it around. Can a loan exist with no student? Can a student exist with no loans?', 'Think of the new student on day one. Zero loans, and still a perfectly good student record.', 'Could the library record a loan that nobody made?'],
    why: 'On the diagram, that’s the ○ (zero allowed) next to the crow’s foot on the Loan side, and the double bar (exactly one) on the Student side.' },
  { w: 'reveal', id: 'p1', title: 'Design your own ERD', q: 'Design an ERD for a school CCA (club) system: students join clubs, each club has one teacher-in-charge, and clubs hold events. List entities, key attributes and relationships with cardinality.', a: 'Possible answer: Student(student_id, name, class); Club(club_id, name, teacher_id FK); Teacher(teacher_id, name); Membership(student_id FK, club_id FK, role, joined) resolves Student–Club many-to-many; Event(event_id, club_id FK, date, venue). Relationships: Teacher 1–M Club (or 1–1 if a teacher leads only one club), Club 1–M Event, Student M–M Club via Membership.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Why is designing on a whiteboard first cheaper than fixing a badly designed database later?' }
]);

CASE('A3.2.3', [
  story(`<p>The old spreadsheet stored phone numbers as numbers, so “+65 9123 4567” became 6591234567 and leading zeros vanished from student codes. Mira sighs: “Choosing the wrong data type is a silent bug.”</p>`),
  table(['Data type', 'Stores', 'Example', 'Careful!'], [
    ['INTEGER / INT', 'Whole numbers', 'grade = 11, copies = 3', 'Don’t use for IDs with leading zeros or phone numbers'],
    ['DECIMAL / NUMERIC(p,s)', 'Exact decimals with fixed precision', 'price = 4.50', 'Best for money (avoids rounding errors)'],
    ['FLOAT / REAL', 'Approximate decimals', 'temperature = 31.7', 'Not for money'],
    ['CHAR(n)', 'Fixed-length text', 'house_code CHAR(3) = "PHX"', 'Pads short values with spaces'],
    ['VARCHAR(n) / TEXT', 'Variable-length text', 'name, phone = "+65 9123 4567"', 'Set sensible maximum lengths'],
    ['ENUM(a, b, c)', 'Exactly one value from a fixed list', 'cup_size ENUM(\'S\', \'M\', \'L\')', 'Anything not on the list is refused, so plan the list well'],
    ['SET(a, b, c)', 'Zero or more values from a fixed list', 'interests SET(\'art\', \'sport\', \'code\')', 'Handy for tick-box choices'],
    ['BOOLEAN', 'True / false', 'returned = TRUE', 'Some DBMSs store it as 0/1'],
    ['DATE / TIME / DATETIME', 'Dates and times', 'due_date = 2026-12-24', 'Allows date maths like “overdue by 3 days”'],
    ['TIMESTAMP', 'The date and time right now, stamped automatically', 'created_at', 'Can record fractions of a second: vital when thousands of fans grab concert tickets in the same instant']
  ]),
  bit(`Type names change a little from one DBMS to the next, so always peek at the manual for yours. These are the common MySQL-style names. Two big reasons the type matters: you can’t do sums on text, and you can’t sort or filter by date unless it’s stored as a date.`),
  { w: 'bins', id: 'b1', title: 'Pick the best data type', bins: ['INTEGER', 'DECIMAL', 'VARCHAR', 'BOOLEAN', 'DATE'], items: [
    ['Number of pages in a book', 0, 'A whole-number count you might add up or average.'],
    ['Library fine in dollars and cents', 1, 'Money needs exact decimals. FLOAT can drift by a fraction of a cent.'],
    ['Student phone number', 2, 'You never do maths on a phone number, and it may start with + or 0.'],
    ['Has the book been returned?', 3, 'A plain yes-or-no fact.'],
    ['Date of birth', 4, 'Stored as a date so you can sort by it and work out ages.'],
    ['Postal code (Singapore: 6 digits, may start with 0)', 2, 'Stored as a number, 018956 would lose its leading zero.'],
    ['Year group (9 to 13)', 0, 'A small whole number you can compare, like grade > 10.']],
    why: 'Rule of thumb: if you’ll calculate with it, use a number type. If it’s really a label that happens to be made of digits, use text.' },
  { w: 'predict', id: 'p1', title: 'What comes back?', q: 'The old system stored the student code <code>007421</code> and the phone number <code>+65 9123 4567</code> in INTEGER columns. What do you get when you read them back?', options: ['<code>007421</code> and <code>+65 9123 4567</code>, exactly as they were typed in', '<code>7421</code>, and a phone number refused or cut to bare digits', 'An error for both, because neither is a plain whole number'], answer: 1, test: 'Read them back',
    result: table(['Typed in', 'Kept as INTEGER', 'Kept as VARCHAR'], [['007421', '7421', '007421'], ['+65 9123 4567', 'refused, or 6591234567 (it depends on the database)', '+65 9123 4567']]),
    why: 'An integer is a quantity, and quantities have no leading zeros, plus signs or spaces. Codes and phone numbers are labels that happen to be made of digits. A handy test: would you ever add two of them together? If not, store them as text.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Have you ever seen data mangled because of a type mistake (e.g. Excel turning a code into a date)? What would have prevented it?' }
]);

CASE('A3.2.4', [
  story(`<p>Design done; time to build! Mira writes her first <code>CREATE TABLE</code> statements. Bit adds a challenge: “Make the database refuse silly data all by itself.”</p>`),
  `<p>Constructing a table means choosing its <b>name</b>, <b>fields</b> and <b>data types</b>, a <b>primary key</b>, any <b>foreign keys</b> to other tables, and <b>constraints</b> such as <code>NOT NULL</code>, <code>UNIQUE</code>, <code>DEFAULT</code> and <code>CHECK</code>.</p>`,
  { w: 'code', src: `CREATE TABLE Club (\n    club_id     INTEGER PRIMARY KEY,\n    name        VARCHAR(60) NOT NULL UNIQUE,\n    room        CHAR(4),\n    max_members INTEGER CHECK (max_members > 0)\n);\n\nCREATE TABLE Membership (\n    student_id INTEGER REFERENCES Student(student_id),\n    club_id    INTEGER REFERENCES Club(club_id),\n    role       VARCHAR(20) DEFAULT 'member',\n    PRIMARY KEY (student_id, club_id)          -- composite key\n);`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Build the Club tables', q: 'Run the script once. Then take the <code>--</code> away from the last line, press <b>Reset DB</b> and run the whole script again. Which rule stops Chess from being added? Change its 0 to 1, press Reset DB and try once more.', setup: LIB_DB,
    start: `CREATE TABLE Club (\n  club_id INTEGER PRIMARY KEY,\n  name VARCHAR(60) NOT NULL UNIQUE,\n  room CHAR(4),\n  max_members INTEGER CHECK (max_members > 0)\n);\nINSERT INTO Club VALUES (1, 'Robotics', 'L201', 24);\nINSERT INTO Club VALUES (2, 'Debate', 'B105', 16);\nSELECT * FROM Club;\n-- INSERT INTO Club VALUES (3, 'Chess', 'C001', 0);` },
  { w: 'quiz', id: 'q1', title: 'Integrity check', q: 'With <code>PRAGMA foreign_keys</code> on, what happens if you insert a Loan for <code>student_id = 99</code>, who doesn’t exist?', options: ['The DBMS rejects it: referential integrity', 'It is accepted and a blank student is created', 'Student 99 is automatically deleted', 'The Loan table is dropped'], answer: 0, why: 'A foreign key must match an existing primary key (or be NULL). This is referential integrity: no loans for imaginary students!', hints: [null, 'A database never invents records just to make things fit.', 'An INSERT adds things. It can’t delete anything.', 'An INSERT can fail, but it can’t destroy a table.'] },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Constraints make the database stop people entering bad data. Why is it better to enforce rules in the database itself rather than trusting every app that uses it?' }
]);

CASE('A3.2.5', [
  story(`<p>Mira finds an old “mega-table” where each row has a student, their house, and a list of all their books in one cell: “Klara and the Sun, Hello World”. Changing a house name means editing 40 rows; deleting the last loan of a book deletes the book itself. Bit names the culprits: <b>update, insertion and deletion anomalies</b>. The cure: <b>normalization</b>.</p>`),
  `<p><span class="keyterm">Normalization</span> organizes tables to reduce redundancy and prevent anomalies, by applying a series of normal forms:</p>`,
  `<p>One idea unlocks all three forms: a <b>functional dependency</b>. Field B <em>depends on</em> field A when knowing A tells you exactly one value of B. Know the student_id and you know the name. Know the house and you know its colour. Normalizing is just making sure every field depends on the right thing.</p>`,
  table(['Normal form', 'Rule', 'Mira’s plain-English version'], [
    ['<b>1NF</b> First normal form', 'Every field holds a single (atomic) value; no repeating groups; each record is unique (has a primary key)', '“One fact per cell, no lists, no duplicate rows.”'],
    ['<b>2NF</b> Second normal form', 'In 1NF, and every non-key attribute depends on the <b>whole</b> primary key (no partial dependency on part of a composite key)', '“If the key has two parts, every field must need both parts.”'],
    ['<b>3NF</b> Third normal form', 'In 2NF, and no non-key attribute depends on another non-key attribute (no transitive dependency)', '“Every field depends on the key, the whole key, and nothing but the key.”']
  ]),
  { w: 'bins', id: 'b1', title: 'Which rule is broken?', bins: ['Breaks 1NF', 'Breaks 2NF', 'Breaks 3NF'], items: [
    ['A “subjects” field containing “Maths, Physics, CS”', 0, 'A list squeezed into one cell is not a single (atomic) value.'],
    ['Loan(<u>student_id, book_id</u>, student_name, loan_date): student_name depends only on student_id', 1, 'student_name leans on just half of the two-part key: a partial dependency.'],
    ['Student(<u>student_id</u>, name, house, house_colour): house_colour depends on house', 2, 'house_colour depends on house, which is not the key: a transitive dependency.'],
    ['Columns phone1, phone2, phone3 for a person', 0, 'The same kind of fact repeated across columns is a repeating group.'],
    ['Order(<u>order_id, item_id</u>, quantity, item_price): item_price depends only on item_id', 1, 'The price is decided by item_id alone, only part of the key.'],
    ['Book(<u>book_id</u>, title, publisher, publisher_country)', 2, 'publisher_country depends on publisher, not directly on book_id.']],
    why: '1NF: one value per cell. 2NF: nothing leans on just part of a two-part key. 3NF: nothing leans on another non-key field.' },
  { w: 'match', id: 'm1', title: 'Name the anomaly', pairs: [['Renaming a house means changing hundreds of rows, and missing one leaves the data inconsistent', 'Update anomaly'], ['You can’t record a new book until someone borrows it', 'Insertion anomaly'], ['Deleting the only loan of a book also erases the book’s details', 'Deletion anomaly']], why: 'All three anomalies grow from the same root: a fact stored in the wrong table, or in too many places.' },
  { w: 'predict', id: 'p1', title: 'How many edits?', q: 'Phoenix house is renamed Fenix. In the old mega-table every loan row repeats the borrower’s house, and Phoenix students have 40 loans on record. In a 3NF design the house name lives in one row of a House table. How many rows must be edited in each design?', options: ['1 in each', '40 in the mega-table, 1 in the 3NF design', '40 in each', '1 in the mega-table, 40 in the 3NF design'], answer: 1, test: 'Rename the house',
    bars: [['Mega-table', 40, '40 rows'], ['3NF design', 1, '1 row']],
    why: 'Store a fact once and you change it once. Store it 40 times and you must change it 40 times, and missing a single row leaves the database arguing with itself. That is the update anomaly, and removing it is the whole point of normalizing.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Write the “key, whole key, nothing but the key” rule in your own words. Can you think of a pattern in your notes or files that has the same redundancy problem?' }
]);

CASE('A3.2.6', [
  story(`<p>A bubble tea shop asks Mira to fix their order spreadsheet. Every row looks like this: order 501, customer Aisha, phone 8123 4567, items “Taro L, Brown Sugar M”, prices “5.20, 4.80”, outlet Bugis, outlet manager Ken. Time to normalize, step by step!</p>`),
  table(['order_id', 'customer', 'phone', 'items', 'prices', 'outlet', 'manager'], [['501', 'Aisha', '8123 4567', 'Taro L, Brown Sugar M', '5.20, 4.80', 'Bugis', 'Ken'], ['502', 'Ben', '9001 2233', 'Matcha M', '4.50', 'Jurong', 'Priya'], ['503', 'Aisha', '8123 4567', 'Taro L', '5.20', 'Jurong', 'Priya']]),
  { w: 'order', id: 'o1', title: 'Normalize in the right order', items: [
    '1NF: split the lists so each row holds one item: OrderLine(order_id, drink, size, price)',
    '1NF: give every table a primary key, e.g. OrderLine(<u>order_id, drink_id</u>, quantity)',
    '2NF: move facts that depend on only part of the key: price depends on drink_id → Drink(<u>drink_id</u>, name, size, price)',
    '2NF: customer and outlet depend on order_id only → Order(<u>order_id</u>, customer_id, outlet_id, date)',
    '3NF: remove transitive dependencies: phone depends on customer → Customer(<u>customer_id</u>, name, phone)',
    '3NF: manager depends on outlet → Outlet(<u>outlet_id</u>, name, manager)'], why: 'Each normal form stands on the one before it, so the journey is always 1NF, then 2NF, then 3NF.' },
  { w: 'reveal', id: 'p1', title: 'Your turn: the library', q: 'Normalize this to 3NF: <code>BorrowRecord(student_id, student_name, house, house_colour, book_id, title, author, loan_date)</code>. List your final tables with primary keys (PK) and foreign keys (FK).', a: '<p>Student(<b>student_id</b> PK, student_name, house FK)<br>House(<b>house</b> PK, house_colour)<br>Book(<b>book_id</b> PK, title, author)<br>Loan(<b>loan_id</b> PK, student_id FK, book_id FK, loan_date)<br>(or Loan with composite key student_id + book_id + loan_date). house_colour depended on house, not the student (a transitive dependency), so it moved out for 3NF.</p>' },
  { w: 'sql', id: 's1', title: 'The payoff', q: 'In our normalized library, a student’s name lives in exactly one place. Update Mira’s name once, then see it reflected in every loan. Run this:', setup: LIB_DB, start: `UPDATE Student SET name = 'Mira Tan Wei' WHERE student_id = 1;\nSELECT Student.name, Book.title FROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE Student.student_id = 1;` },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Normalization can feel slow and fiddly at first. What did you find hardest, and how did you push through it?' }
]);

CASE('A3.2.7', [
  story(`<p>The library dashboard now joins six tables every time someone opens it, and it’s getting slow. A data engineer suggests copying the student’s name into the Loan table to save a join. “But that’s… unnormalizing!” Mira protests. “Sometimes,” says Bit, “breaking the rules on purpose is a design choice.”</p>`),
  `<p><span class="keyterm">Denormalization</span> deliberately adds some redundancy back (duplicated fields, pre-joined or pre-calculated tables) to make <b>reading</b> faster.</p>`,
  panels([
    ['👍 Advantages', '<ul><li>Faster queries: fewer joins</li><li>Simpler queries for reports</li><li>Good for read-heavy systems: dashboards, analytics, data warehouses</li></ul>'],
    ['👎 Disadvantages', '<ul><li>Redundant data takes more storage</li><li>Update anomalies return: copies can get out of sync</li><li>Slower, more complex writes (update every copy)</li><li>Integrity must be managed by code or triggers</li></ul>']
  ]),
  { w: 'debate', id: 'd1', title: 'Break the rule on purpose?', claim: 'The library should copy each borrower’s name into the Loan table so the dashboard needs one join fewer.',
    pro: [['Faster reads', 'The busiest screen in the library gets its answer without joining to the Member table every time.'], ['Simpler queries', 'The dashboard’s SQL gets shorter, and easier for the next person to read.'], ['Reads far outnumber writes', 'Names are looked at thousands of times a day and changed almost never.']],
    con: [['Two copies can disagree', 'If a member changes their name and only one copy is updated, the database now holds two truths.'], ['Every write does more work', 'Each new loan has to copy the name, and each change of name has to touch every loan.'], ['It takes more space', 'The same name is stored once per loan instead of once per member.'], ['An index might be enough', 'A join on an indexed key is often quick already. Measure before you break the rules.']],
    verdict: 'Denormalizing is a real engineering choice for screens that are read far more than they are written: live bank balances and medication records stay normalized, while monthly reports, product catalogue pages and data warehouses often are not. The price is redundancy. So do it deliberately: keep the key beside the copy, decide how the copy stays up to date, and write the decision down.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Denormalizing trades integrity for speed. Who should make this decision in a real organization, and what would you want to know first?' }
]);

/* ===================== A3.3 Database programming ===================== */
CASE('A3.3.1', [
  story(`<p>Bit hands Mira four different keys on a ring: one builds rooms, one moves furniture, one decides who may enter, one undoes mistakes. “SQL is really four languages in one,” Bit says.</p>`),
  table(['Language', 'Purpose', 'Key commands'], [
    ['<b>DDL</b> Data definition language', 'Define and change the structure (schema)', 'CREATE, ALTER, DROP, TRUNCATE'],
    ['<b>DML</b> Data manipulation language', 'Query and change the data itself', 'SELECT, INSERT, UPDATE, DELETE'],
    ['<b>DCL</b> Data control language', 'Control access and permissions', 'GRANT, REVOKE'],
    ['<b>TCL</b> Transaction control language', 'Manage transactions', 'COMMIT, ROLLBACK, SAVEPOINT']
  ]),
  { w: 'bins', id: 'b1', title: 'Which SQL language?', bins: ['DDL', 'DML', 'DCL', 'TCL'], items: [
    ['CREATE TABLE Club (…)', 0, 'It builds a new structure.'],
    ['SELECT title FROM Book', 1, 'It reads data.'],
    ['GRANT SELECT ON Book TO librarian', 2, 'It hands out a permission.'],
    ['ROLLBACK', 3, 'It undoes the current transaction.'],
    ['ALTER TABLE Book ADD isbn TEXT', 0, 'It changes the structure of a table.'],
    ['DELETE FROM Loan WHERE returned = 1', 1, 'It removes rows of data. The table itself stays.'],
    ['REVOKE DELETE ON Loan FROM student_helper', 2, 'It takes a permission away.'],
    ['COMMIT', 3, 'It makes the transaction’s changes permanent.']],
    why: 'Definition builds the rooms, Manipulation moves the furniture, Control decides who gets a key, Transaction control is the undo-or-keep switch.' },
  { w: 'sql', id: 's1', title: 'Use DDL to grow the database', q: 'The librarian wants to store ISBNs. Add a column with <code>ALTER TABLE</code>, then view the books.', setup: LIB_DB, start: `ALTER TABLE Book ADD COLUMN isbn TEXT;\nSELECT * FROM Book;` },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'DCL lets you give each person only the access they need. Who should be allowed to DELETE loans in a school library system, and why?' }
]);

CASE('A3.3.2', [
  story(`<p>Case files arrive: “Who borrowed <em>Weapons of Math Destruction</em>?”, “Which Phoenix house students have books out?”, “Which loans are overdue?” Answering them means combining tables. Mira picks up her magnifying glass: <code>SELECT … FROM … JOIN … WHERE …</code>.</p>`),
  `<p>A query between two tables uses a <b>join</b> on the matching key fields:</p>`,
  { w: 'code', src: `SELECT Student.name, Book.title          -- which columns\nFROM Loan                                  -- start table\nJOIN Student ON Loan.student_id = Student.student_id   -- match keys\nJOIN Book    ON Loan.book_id    = Book.book_id\nWHERE Book.genre = 'Society'               -- filter rows\nORDER BY Student.name;                     -- sort`, lang: 'sql', run: false },
  terms([['SELECT … FROM', 'Choose columns and tables.'], ['WHERE', 'Filter rows: =, &lt;&gt;, &gt;, &lt;, AND, OR, NOT, BETWEEN, IN, LIKE ‘Ki%’'], ['JOIN … ON', 'Combine rows from two tables where keys match (INNER JOIN).'], ['ORDER BY … ASC/DESC', 'Sort results.'], ['DISTINCT', 'Remove duplicate rows.']]),
  { w: 'sql', id: 's1', title: 'Case 1: who borrowed it?', q: 'Find the <b>names</b> of students who borrowed the book <em>Weapons of Math Destruction</em>.', setup: LIB_DB, start: `SELECT Student.name\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE Book.title = '';`, check: `SELECT Student.name FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Book.title = 'Weapons of Math Destruction';`, more: LIB_MORE, hint: 'Fill in the title inside the quotes, exactly as it appears in the Book table.' },
  { w: 'sql', id: 's2', title: 'Case 2: overdue alert', q: 'Today is <b>2026-12-19</b>. List the <b>name</b> and <b>title</b> for every loan that is not returned (<code>returned = 0</code>) and whose <code>due_date</code> is before today.', setup: LIB_DB, start: `SELECT Student.name, Book.title\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE ...;`, check: `SELECT Student.name, Book.title FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Loan.returned = 0 AND Loan.due_date < '2026-12-19';`, more: LIB_MORE, hint: 'You need two conditions joined with AND. Dates in YYYY-MM-DD text compare correctly with &lt;.' },
  { w: 'sql', id: 's3', title: 'Case 3: house detective', q: 'List the <b>titles</b> (no duplicates) of books currently borrowed (not returned) by students in <b>Phoenix</b> house, sorted A to Z.', setup: LIB_DB, start: `SELECT DISTINCT Book.title\nFROM ...`, check: `SELECT DISTINCT Book.title FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Student.house = 'Phoenix' AND Loan.returned = 0 ORDER BY Book.title;`, order: 0, orderHint: 'A to Z is ORDER BY Book.title, with no DESC.', more: LIB_MORE, hint: 'Join all three tables, then keep only rows where the house is Phoenix and returned is 0.' },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Which query took you the most attempts? What did each error message teach you?' }
]);

CASE('A3.3.3', [
  story(`<p>A new book arrives, Siti returns <em>The Midnight Library</em>, and a duplicate test loan needs removing. Mira’s job: keep the data true to the real world. Bit warns: “UPDATE and DELETE without a WHERE clause are the most dangerous words in SQL.”</p>`),
  { w: 'code', src: `INSERT INTO Book (book_id, title, author, genre, year, copies)\nVALUES (9, 'Atomic Habits', 'James Clear', 'Self-help', 2018, 2);\n\nUPDATE Loan SET returned = 1\nWHERE loan_id = 4;                 -- ALWAYS check your WHERE!\n\nDELETE FROM Loan\nWHERE loan_id = 10;`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Mission: update the records', q: 'Do all three jobs: (1) INSERT book 9, <em>Atomic Habits</em> by James Clear, genre Self-help, 2018, 2 copies; (2) mark loan 4 as returned; (3) delete loan 10. The checker compares your whole database to the expected one.', setup: LIB_DB, start: `-- write your INSERT, UPDATE and DELETE here\n`, check: `INSERT INTO Book VALUES (9,'Atomic Habits','James Clear','Self-help',2018,2); UPDATE Loan SET returned = 1 WHERE loan_id = 4; DELETE FROM Loan WHERE loan_id = 10;`, checkDb: true, why: 'Every row of all three tables matches: book 9 is in, loan 4 is returned, loan 10 is gone, and nothing else moved.', hint: 'Check spelling inside quotes, and that only loan 4 changed and only loan 10 was deleted.' },
  { w: 'quiz', id: 'q1', title: 'Disaster drill', q: 'Someone runs <code>UPDATE Student SET house = \'Tiger\';</code> What happens?', options: ['Every student is moved to Tiger house', 'Only the first student changes', 'Nothing, because there is no WHERE', 'An error occurs'], answer: 0, why: 'Without WHERE, UPDATE affects every row. Always write the WHERE first, and test with a SELECT using the same condition.', hints: [null, 'SQL doesn’t stop at the first row unless you say which rows you mean.', 'A missing WHERE doesn’t mean “do nothing”. It means “no filter at all”.', 'The statement is perfectly valid SQL, and that’s exactly what makes it dangerous.'] },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Data changes affect real people (a wrong fine, a lost record). What habits would make you a trustworthy database operator?' }
]);

CASE('A3.3.4', [
  story(`<p>The principal wants numbers for the end-of-year report: How many loans? Which genre is most popular? Which house reads the most? Bit cracks its knuckles: “Time for aggregate functions.”</p>`),
  terms([['COUNT()', 'How many rows (or non-null values).'], ['SUM()', 'Total of a numeric column.'], ['AVG()', 'Average (mean).'], ['MIN() / MAX()', 'Smallest / largest value.'], ['GROUP BY', 'Calculate the aggregate separately for each group.'], ['HAVING', 'Filter groups after aggregating (WHERE filters rows before).']]),
  { w: 'code', src: `SELECT genre, COUNT(*) AS books, SUM(copies) AS total_copies\nFROM Book\nGROUP BY genre\nHAVING COUNT(*) >= 2\nORDER BY total_copies DESC;`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Which house reads most?', q: 'Show each <b>house</b> and the <b>number of loans</b> made by its students, as two columns, most loans first.', setup: LIB_DB, start: `SELECT Student.house, COUNT(*) AS loans\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\n...`, check: `SELECT Student.house, COUNT(*) FROM Loan JOIN Student ON Loan.student_id = Student.student_id GROUP BY Student.house ORDER BY COUNT(*) DESC;`, order: 1, orderHint: 'Most loans first means sorting by the count, with DESC.', more: LIB_MORE, hint: 'Add GROUP BY Student.house and ORDER BY loans DESC.' },
  { w: 'sql', id: 's2', title: 'Average book age', q: 'Find the <b>average publication year</b> of books in each genre, but only for genres with <b>more than one book</b>. Two columns: genre and average year.', setup: LIB_DB, start: `SELECT genre, AVG(year)\nFROM Book\n...`, check: `SELECT genre, AVG(year) FROM Book GROUP BY genre HAVING COUNT(*) > 1;`, more: LIB_MORE, hint: 'GROUP BY genre, then keep only the groups with more than one book: HAVING COUNT(*) &gt; 1.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Numbers in reports can be framed in many ways (“Phoenix reads most!” vs “Phoenix has most students”). How can aggregate data mislead, and how would you present it fairly?' }
]);

CASE('A3.3.5', [
  story(`<p>The student library helpers should see who has which book, but not students’ full records. The principal wants a one-line way to see overdue loans. Mira discovers <b>views</b>: saved queries that behave like tables.</p>`),
  `<p>A <span class="keyterm">view</span> is a virtual table defined by a query. It stores no data of its own (unless materialized); every time you use it, the query runs on the current data.</p>`,
  panels([
    ['🪟 Why use views?', '<ul><li><b>Security:</b> show only certain columns or rows to certain users</li><li><b>Simplicity:</b> hide complex joins behind a simple name</li><li><b>Consistency:</b> everyone uses the same definition of “overdue”</li><li><b>Independence:</b> underlying tables can change while the view stays the same</li></ul>'],
    ['🔍 Kinds of view', '<ul><li><b>Simple view:</b> based on one table; often updatable</li><li><b>Complex view:</b> joins, groups or calculations; usually read-only</li><li><b>Materialized view:</b> stores the query result physically and refreshes it periodically: fast reads, possibly stale data</li></ul>']
  ]),
  { w: 'sql', id: 's1', title: 'Create the overdue view', q: 'Create a view called <code>Overdue</code> (name, title, due_date) for unreturned loans due before 2026-12-19, then query it like a table.', setup: LIB_DB, start: `CREATE VIEW Overdue AS\nSELECT Student.name, Book.title, Loan.due_date\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE Loan.returned = 0 AND Loan.due_date < '2026-12-19';\n\nSELECT * FROM Overdue;` },
  { w: 'reflect', id: 'r', lp: 'caring', q: 'How do views help protect students’ privacy in a school database?' }
]);

CASE('A3.3.6', [
  story(`<p>Mira transfers $20 from her savings to pay a library fine. The bank subtracts $20 from savings… then the server crashes before adding it anywhere. Is the money gone? Bit: “Not if the bank uses <b>transactions</b>.”</p>`),
  `<p>A <span class="keyterm">transaction</span> is a group of operations treated as one indivisible unit of work: either all succeed (<b>COMMIT</b>) or none take effect (<b>ROLLBACK</b>). Transactions follow the <b>ACID</b> properties:</p>`,
  table(['Property', 'Meaning', 'Bank transfer example'], [
    ['<b>Atomicity</b>', 'All or nothing', 'Both the debit and the credit happen, or neither does'],
    ['<b>Consistency</b>', 'A transaction takes the database from one valid state to another, obeying all rules', 'Total money in the bank is unchanged; no negative balances if forbidden'],
    ['<b>Isolation</b>', 'Concurrent transactions don’t interfere; each behaves as if it ran alone', 'Two simultaneous withdrawals can’t both spend the same dollars'],
    ['<b>Durability</b>', 'Once committed, changes survive crashes and power cuts', 'After “Transfer successful”, the result is permanently stored']
  ]),
  { w: 'sql', id: 's1', title: 'Rollback rescue', q: 'Run this. The DELETE happens inside a transaction, then we ROLLBACK. Are the loans still there?', setup: LIB_DB, start: `BEGIN TRANSACTION;\nDELETE FROM Loan;\nSELECT COUNT(*) AS loans_during FROM Loan;\nROLLBACK;\nSELECT COUNT(*) AS loans_after_rollback FROM Loan;` },
  { w: 'match', id: 'm1', title: 'ACID in action', pairs: [['A crash halfway through a transfer leaves both accounts untouched', 'Atomicity'], ['A rule says stock can never go below zero, and every transaction respects it', 'Consistency'], ['Two cashiers selling the last concert ticket at once: only one succeeds', 'Isolation'], ['Your exam grade, once saved, survives a server reboot', 'Durability']], why: 'A-C-I-D: all or nothing, rules always kept, no stepping on each other, and saved for good.' },
  clue('The switches behind ACID', `<p>The transaction-control commands are how you ask for ACID behaviour. <code>START TRANSACTION</code> (or <code>BEGIN</code>) says “treat what follows as one unit”. <code>SAVEPOINT name</code> drops a bookmark part-way through, so you can rewind to it without losing everything. <code>ROLLBACK</code> rewinds, and <code>COMMIT</code> makes the lot permanent and visible to everyone else.</p>`),
  { w: 'order', id: 'o1', title: 'Life of a safe transfer', q: 'Mira pays her $20 fine. Put the steps of the transaction in order.', items: [
    'START TRANSACTION',
    'The rows for both accounts are locked so no other transaction can touch them',
    '$20 is taken from Mira’s savings and added to the library’s account',
    'The database checks no rule is broken (no negative balance, totals still add up)',
    'COMMIT: both changes become permanent together',
    'The locks are released and other transactions can use those rows again'],
    why: 'If anything had gone wrong before the COMMIT, a ROLLBACK would have put every row back exactly as it was.' },
  panels([
    ['👍 What ACID buys you', '<ul><li>Data stays <b>consistent</b> before and after every transaction, so decisions made from it can be trusted</li><li><b>Integrity:</b> no half-finished or lost changes</li><li><b>Many users at once</b>, thanks to isolation</li><li><b>Recovery:</b> after a crash, savepoints and rollbacks bring the data back to its last good state</li></ul>'],
    ['👎 What it costs', '<ul><li><b>Performance overhead:</b> locking, checking and logging all take time, and it shows on big databases</li><li><b>Harder to scale:</b> lots of simultaneous transactions across huge data sets get complicated</li><li><b>More complexity</b> to build, so more expertise is needed</li><li><b>More management time</b> to keep it all healthy</li></ul><p>That’s why some NoSQL systems relax ACID for speed and settle for “eventual consistency”.</p>']
  ]),
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Which apps you use must be fully ACID? Which could tolerate a few seconds of inconsistency (e.g. a like count)?' }
]);

/* ===================== A3.4 Alternative databases and data warehouses ===================== */
CASE('A3.4.1', [
  story(`<p>Mira’s friend works on a food-delivery app. Its menus change shape constantly, riders’ locations update every second, and orders must never be lost. “We don’t use just one database,” her friend laughs. “We use four!”</p>`),
  { w: 'cards', id: 'c1', title: 'Database zoo', cards: [
    ['🧾 NoSQL', 'Non-relational databases with <b>flexible schemas</b>. The best-known kind stores each item as a <b>document</b> (MongoDB: JSON-like records) with everything about it tucked inside. Cousins include <b>key-value</b> stores (Redis), <b>column-family</b> stores (Cassandra) and <b>graph</b> databases (Neo4j: social networks, recommendations). They spread easily across many servers and suit big, fast-changing, varied data.'],
    ['☁️ Cloud databases (platform as a service, PaaS)', 'An ordinary database, but hosted on a provider’s computers and reached over the internet (Amazon RDS, Google Cloud SQL, Firebase). It can <b>grow or shrink on demand</b>, sit in data centres <b>around the world</b> so far-away users aren’t kept waiting, be managed by you or by the provider, and is <b>backed up professionally</b>, so there’s less downtime when something breaks. The catch: you depend on the provider and on your connection.'],
    ['🗺️ Spatial databases', 'Built for geography: points, lines, polygons, even 3D shapes. Often the engine inside a <b>geographic information system (GIS)</b>. They can <b>measure</b> lengths and distances, tell you whether two areas <b>overlap</b>, find the <b>centre</b> of a shape, and <b>build new shapes</b> from old ones. “All hawker centres within 1 km of me” is a spatial query. Used by maps, ride-hailing and city planners.'],
    ['⚡ In-memory databases', 'Keep the whole data set in <b>RAM</b> instead of fetching it from disk each time, so answers come back in microseconds (Redis, SAP HANA). Used for real-time jobs: online games, live banking, medical devices, streams of sensor readings, busy shopping sites. RAM forgets when the power goes, so they need a plan for saving a copy.']] },
  clue('One document, everything inside', `<p>In a relational design, a recipe app would need a Recipe table, an Ingredient table, a Step table and a Comment table, all joined by keys. A document database stores the whole recipe as <b>one</b> record:</p>
<pre style="background:#1e1b2e;color:#f3f0ff;padding:.8em 1em;border-radius:12px;white-space:pre-wrap;font-size:.85rem;line-height:1.5">{ "name": "Kaya toast",
  "serves": 2,
  "ingredients": ["bread", "kaya", "butter"],
  "steps": ["Toast the bread", "Spread", "Sandwich"],
  "latest_comments": [ { "by": "Dev", "text": "So good!" } ] }</pre>
<p>The next recipe can have a <code>video</code> field, or no comments at all, and nothing breaks. That’s what a <b>flexible schema</b> means. It’s also handy for product pages, where a kettle and a T-shirt need completely different details.</p>`),
  { w: 'bins', id: 'b1', title: 'Which database for the job?', bins: ['Relational', 'NoSQL document', 'Graph', 'Spatial', 'In-memory'], items: [
    ['Payments and order totals that must be exact', 0, 'Exact, rule-checked transactions are relational home turf.'],
    ['Restaurant menus with very different structures', 1, 'Each menu can be its own document with its own shape.'],
    ['“Friends of friends who like the same food”', 2, 'Hopping along connections is exactly what a graph database is built for.'],
    ['Nearest available rider to the customer', 3, 'A question about distance on a map needs spatial queries.'],
    ['Live leaderboard for a game updated 10,000 times per second', 4, 'Only RAM is fast enough for that many updates a second.']],
    why: 'Real apps often mix several of these. The skill is matching each kind of data to the tool that suits it.' },
  { w: 'quiz', id: 'q1', title: 'Launch day', q: 'Three friends want their study-buddy app live by this afternoon. It needs to reach users in other countries, back itself up, and cope if it suddenly goes viral. Nobody on the team wants to look after a server. What should they pick?', options: ['A cloud-hosted database (PaaS)', 'An in-memory database on one founder’s laptop', 'A flat file on a shared drive', 'A spatial database'], answer: 0,
    hints: [null, 'What happens to RAM, and to the app, when that laptop’s lid closes?', 'You met the flat file’s problems in the very first case of this land. And who backs it up?', 'Spatial databases are for maps and shapes. Is that their main problem?'],
    why: 'The provider handles the hardware, the backups and the scaling, and its data centres around the world keep the app quick for far-away users.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Relational databases have been around since the 1970s. Is newer always better? What might we lose by abandoning the relational model?' }
]);

CASE('A3.4.2', [
  story(`<p>A supermarket chain has separate databases for tills, online orders, stock and loyalty cards. The CEO asks, “Do rainy days change what people buy in the east vs the west?” Nobody can answer quickly. Mira suggests building a <b>data warehouse</b>.</p>`),
  `<p>A <span class="keyterm">data warehouse</span> is a central store of <b>historical</b> data gathered from many sources, cleaned up and organized purely for analysis. It never handles day-to-day transactions, and it is <b>append-only</b>: you add to it, you don’t edit or delete.</p>`,
  table(['', 'Everyday (transactional) database', 'Data warehouse'], [
    ['Its job', 'Run the business right now: take the order, record the payment', 'Understand the business: spot trends, plan ahead'],
    ['The data', 'Current, from one system', 'Years of history, from every system'],
    ['Changes', 'Rows are added, edited and deleted all day', 'New data is only ever added'],
    ['A typical question', '“Is seat 14C still free?”', '“How have December bookings changed over five years?”']
  ]),
  table(['Objective', 'What it means'], [
    ['Integration', 'Combine data from many systems (sales, stock, web, weather) into one consistent structure'],
    ['Historical analysis', 'Keep years of data (time-variant) to spot trends'],
    ['Non-volatile', 'Data is loaded and read, rarely changed, so reports are stable'],
    ['Subject-oriented', 'Organized around business subjects (sales, customers) rather than applications'],
    ['Business intelligence', 'Fast, complex queries and dashboards to support decisions']
  ]),
  clue('ETL: how data gets in', `<p><b>Extract</b> the data from all the source systems. <b>Transform</b> it into one clean, consistent shape. <b>Load</b> it into the warehouse, usually on a schedule such as every night.</p><p>The transform step is where the detective work happens. Four cleaning jobs:</p><ul><li><b>Standardizing</b> (the book’s word is data normalization): get everything into one format. Careful, this is <em>not</em> the 1NF/2NF/3NF kind of normalization!</li><li><b>Cleansing:</b> find and fix obvious errors.</li><li><b>Filtering:</b> throw out data the warehouse doesn’t want.</li><li><b>Validating:</b> check each row obeys the warehouse’s rules.</li></ul>`),
  { w: 'order', id: 'o1', title: 'Build the pipeline', items: ['Extract yesterday’s sales from 120 till databases', 'Transform: convert all prices to SGD, fix product codes, remove duplicate rows', 'Load the clean data into the warehouse', 'Analysts run reports and dashboards on the warehouse'], why: 'E, T, L, in that order: you can’t clean what you haven’t collected, and you don’t load what you haven’t cleaned.' },
  { w: 'bins', id: 'b1', title: 'Which cleaning job?', q: 'The supermarket’s night-time ETL run hits these snags. Which cleaning job deals with each?', bins: ['Standardize', 'Cleanse', 'Filter', 'Validate'], items: [
    ['Dates arrive as 03/04/26, 2026-04-03 and “3 Apr”. Make them all YYYY-MM-DD', 0, 'Same information, different formats: bring them into one.'],
    ['A till recorded a $4 loaf of bread as $4000', 1, 'An obvious error that needs finding and fixing.'],
    ['Practice sales rung up by trainee cashiers', 2, 'Real rows, but not wanted in the analysis, so leave them out.'],
    ['Make sure every sale has a store ID that exists in the warehouse’s list of stores', 3, 'Checking rows against the warehouse’s own rules.'],
    ['One supplier weighs in grams, another in kilograms', 0, 'Converting to one unit is standardizing.'],
    ['A sale dated next year turns up', 3, 'It breaks a rule (no future sales), so validation catches it.']],
    why: 'Analysts trust the warehouse only because all of this happens before the data goes in. Rubbish in, rubbish out.' },
  { w: 'match', id: 'm1', title: 'Four traits of a warehouse', pairs: [
    ['Till, website and loyalty-card data all end up in one place, in one format', 'Integrated'],
    ['Organized around topics like customers, products and sales, not around the apps that produced the data', 'Subject-oriented'],
    ['You can line up this December against the last five Decembers', 'Time-variant'],
    ['Once a row is loaded, nobody edits or deletes it', 'Non-volatile']],
    why: 'Because the data never changes underneath them, hundreds of analysts can read it at once, and yesterday’s report still matches today’s.' },
  clue('What the business gets out of it', `<ul><li>It can see patterns and trends, which makes <b>forecasting</b> and planning far better than guessing.</li><li>It has one manageable home for the mountains of data it produces.</li><li>Analysis questions are easier to ask than in a database designed for taking orders.</li><li>Many people can explore the data at once, since nothing in it changes.</li></ul>`),
  tok(`<p><b>Think bigger.</b> A school could load years of attendance, canteen spending, library loans and door-swipe times into a warehouse, and start predicting which students “might struggle”. Helpful early warning, or a label that follows you around? Which decisions about a person should never be made from warehouse data alone?</p>`),
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'How is a data warehouse different from the library database you built earlier? Think about who uses each, and how often data changes.' }
]);

CASE('A3.4.3', [
  story(`<p>With the warehouse ready, the supermarket’s analysts start slicing and dicing: sales by region by month by product. Then the data-mining algorithms find something surprising: customers who buy durians on Fridays also buy… ice cream.</p>`),
  `<p><span class="keyterm">Online analytical processing (OLAP)</span> lets analysts explore multidimensional data quickly. Before anyone asks a question, the warehouse data is pre-sorted into a <b>cube</b>: each edge is a <b>dimension</b> (time, region, product) and each little cell holds a <b>measure</b> (sales, profit). Picture a Rubik’s cube where every small block is “how many of <em>this</em> product sold in <em>this</em> region in <em>this</em> month”.</p>`,
  `<p>The cube is built from a central table of facts (every sale) linked by keys to small tables describing each dimension. Draw it and it looks like a star, so it’s called a <b>star schema</b> (or a <b>snowflake schema</b> when the dimension tables branch out further).</p>`,
  table(['OLAP operation', 'What it does', 'Example'], [['Roll-up', 'Summarize to a higher level', 'Daily → monthly sales'], ['Drill-down', 'Go into more detail', 'Country → city → store'], ['Slice', 'Fix one dimension to a value', 'Only 2026 data'], ['Dice', 'Select a sub-cube on several dimensions', 'Drinks, in the east, in Q3'], ['Pivot', 'Rotate the view', 'Swap rows and columns']]),
  { w: 'bins', id: 'b1', title: 'Which OLAP move?', q: 'The regional manager keeps firing requests at the analyst. Which operation answers each one?', bins: ['Roll-up', 'Drill-down', 'Slice', 'Dice', 'Pivot'], items: [
    ['“I don’t need every month. Give me totals per year.”', 0, 'Summarizing up to a bigger unit is a roll-up.'],
    ['“Sales dipped in March. Show me March week by week.”', 1, 'Zooming into finer detail is a drill-down.'],
    ['“Just the Tampines store, please.”', 2, 'Fixing one dimension to a single value cuts one slice off the cube.'],
    ['“Only snacks and drinks, only weekends, only our two newest stores.”', 3, 'Picking values on several dimensions at once carves out a smaller cube.'],
    ['“Put the stores down the side and the months across the top instead.”', 4, 'Same data, turned to be seen from another side.']],
    why: 'None of these change the data. They are five ways of turning and cutting the same cube to look at it differently.' },
  clue('What OLAP is used for', `<p><b>Sales reports</b> (what sells where), <b>marketing</b> (which campaign actually worked), <b>management reports</b> (the evidence behind a big decision), <b>process checks</b> (where do deliveries keep getting stuck?), <b>budgeting</b> (where is money leaking?) and <b>forecasting</b> (using past trends to predict what customers will want next).</p>`),
  `<p><span class="keyterm">Data mining</span> uses algorithms to discover hidden patterns in large data sets automatically. Here’s the difference in one line: <b>OLAP answers questions you already know how to ask</b>, on data that was tidied into a cube beforehand. <b>Data mining goes digging in the raw data for things nobody thought to ask.</b></p>`,
  terms([
    ['Classification', 'Learn from examples that already carry a label, then sort new items into those known groups.'],
    ['Clustering', 'No labels given. Let the algorithm find groups of similar items by itself.'],
    ['Regression', 'Predict a number (a price, a temperature, next month’s sales) from past data.'],
    ['Association rule discovery', 'Find things that turn up together: “baskets with X usually contain Y”.'],
    ['Sequential pattern discovery', 'Find things that happen in order over time: “after A, people often do B”. Also used to study click paths through a website.'],
    ['Anomaly detection', 'Spot the outliers: the rare points that don’t behave like the rest. Something unusual is going on there, and it’s worth a look.']
  ]),
  { w: 'match', id: 'm1', title: 'Data mining techniques', pairs: [
    ['Sorting emails into spam / not spam using labelled examples', 'Classification'],
    ['Grouping customers with similar shopping habits without predefined labels', 'Clustering'],
    ['Predicting next month’s sales figure', 'Regression'],
    ['“People who buy bread often buy kaya”', 'Association rule discovery'],
    ['“Customers who buy a phone often buy a case within a week”', 'Sequential pattern discovery'],
    ['Flagging a credit card used in two countries within an hour', 'Anomaly detection']], why: 'A quick test for telling them apart: are there labels (classification)? A number to predict (regression)? Things together (association) or in order (sequential)? Or one odd one out (anomaly)?' },
  { w: 'apriori', id: 's1', title: 'Basket detective', q: 'Explore rules in these breakfast baskets. Find a rule with high confidence <em>and</em> lift above 1.' },
  world(`<p><b>Mining in the wild.</b> A water company watches the flow into every neighbourhood. One night a meter reads four times its usual 3 am level. Nobody is awake to use that much water, so the system flags an <b>anomaly</b> and a crew finds the burst pipe before breakfast. Meanwhile a video app notices that people who finish a cooking series usually start a travel show within three days. That’s a <b>sequential pattern</b>, and it decides what appears on your home screen.</p>`),
  { w: 'quiz', id: 'q1', title: 'Name that technique', q: 'A bank notices that a card which normally buys lunch and bus rides has just made a $1 test payment followed by three purchases of expensive headphones overseas, all within ten minutes. Which technique raised the alarm?', options: ['Clustering', 'Regression', 'Association rule discovery', 'Anomaly detection'], answer: 3,
    hints: ['Clustering makes groups of similar customers. Here one card is behaving unlike its own past.', 'Regression predicts a number. Nothing is being predicted here.', 'Association finds items bought together across many baskets. This is about one card suddenly acting out of character.', null],
    why: 'The purchases are outliers compared with how this card usually behaves, so they get flagged for a closer look before more money disappears.' },
  tok(`<p><b>Think bigger.</b> Mining can fool the miner. Pick data that doesn’t represent everyone (<b>selection bias</b>), go looking only for what you already believe (<b>confirmation bias</b>), collect measurements carelessly (<b>measurement bias</b>), or build a model that fits old data so snugly it fails on new data (<b>overfitting</b>), and the “pattern” you find may not be real. Is bias in data mining unavoidable? What would you do to keep it in check?</p>`),
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Loyalty cards let shops mine your purchases. What patterns would you be uncomfortable with a company discovering about you?' }
]);

CASE('A3.4.4', [
  story(`<p>A global messaging app has users in Singapore, Brazil and Germany. Storing everything in one data centre would make Brazilians wait and would break if that centre flooded. So the database is spread across continents, yet it still behaves like one. How?</p>`),
  `<p>A <span class="keyterm">distributed database</span> stores data across multiple sites (servers or data centres) connected by a network, managed so that it looks and feels like one single database. (It only works if the network between the sites is fast and reliable.)</p>`,
  terms([
    ['Homogeneous', 'Every site runs the same DBMS, the same operating system and the same schema. Easier to manage.'],
    ['Heterogeneous', 'Sites may use different DBMSs, operating systems or schemas, so a translation layer often has to sit in between.'],
    ['Fragmentation', 'The database is cut into pieces and each piece lives at a different site. Put the pieces together and you have the whole thing again.'],
    ['Replication', 'Sites hold copies of the same data, so it is available everywhere. The price: every copy must be kept in step.']
  ]),
  world(`<p><b>Clip in.</b> A chain of climbing gyms runs in twelve countries. Staff at the Lisbon gym only care about Lisbon: today’s bookings, which walls are open, who’s on shift. So Lisbon keeps its own <b>fragment</b> of the database on site, and so does every other gym. Head office asks different questions (“which cities are growing?”) and its queries reach across all the fragments at once.</p>`),
  { w: 'cards', id: 'c1', title: 'Eight features of distributed databases', cards: [
    ['🚦 Concurrency control', 'People on different continents may change the same data at the same moment. <b>Pessimistic</b> control expects a clash, so it locks the data first. <b>Optimistic</b> control expects no clash, skips the lock and checks for conflicts at the end.'],
    ['🤝 Data consistency', 'How quickly must all sites agree? <b>Strong:</b> every site is updated before anyone reads (safest, slowest). <b>Eventual:</b> sites may disagree briefly but settle to the same answer (fast, slightly out of date). <b>Causal:</b> things that depend on each other are kept in order; everything else can be eventual.'],
    ['✂️ Data partitioning', 'Split the data into smaller pieces so each site handles part of the load. By <b>list</b> (named values, e.g. country codes), by <b>range</b> (e.g. dates or ID bands), by <b>hash</b> (a function scatters rows evenly) or <b>round-robin</b> (deal rows out in turn).'],
    ['🔐 Data security', 'More sites, more doors to guard. <b>Authentication</b> (passwords, plus a second factor), <b>encryption</b> (scrambled when stored, unscrambled when read) and <b>validated input</b> (data must pass the rules before it gets in). Some data must also stay in certain countries by law.'],
    ['🙈 Distribution transparency', 'Hide the plumbing so it feels like one database. <b>Access:</b> local and remote data are used the same way. <b>Location:</b> you needn’t know where data lives. <b>Concurrency:</b> other users don’t disturb you. <b>Replication:</b> you can’t tell there are copies. <b>Failure:</b> a backup takes over without you noticing.'],
    ['🛟 Fault tolerance', 'Keep working even when part of the system breaks, thanks to spare copies. The goals: <b>availability</b> (always ready), <b>reliability</b> (runs without failing), <b>safety</b> (protected from unauthorized access) and <b>maintainability</b> (easy to repair).'],
    ['🌍 Global query processing', 'One query may need data from several sites. It is planned as a whole, split into parts that each site answers from its own data, and the partial results are combined into one answer.'],
    ['📑 Replication', 'Keep copies at more than one site. <b>Full:</b> everything everywhere (always available, slow to update). <b>Partial:</b> only the important pieces are copied. <b>None:</b> each piece lives in one place. Updates can flow from one main server out to the others (primary–replica; older books say master–slave), between several main servers (multi-master), or between equals (peer-to-peer).']] },
  { w: 'bins', id: 'b1', title: 'Which way to split?', q: 'The climbing gyms are partitioning their data. Which method is each plan?', bins: ['List', 'Range', 'Hash', 'Round-robin'], items: [
    ['Bookings from 2024 on one server, 2025 on another, 2026 on a third', 1, 'Dates falling between two limits: that’s a range.'],
    ['Members whose country is SG, MY or ID go to the Asia server; PT, ES and FR go to the Europe server', 0, 'Each partition is defined by a list of named values.'],
    ['Feed the member ID into a function and use the result to choose one of 8 servers', 2, 'A hash function scatters rows evenly when there’s no natural way to divide them.'],
    ['Deal new rows out like playing cards: server 1, 2, 3, 1, 2, 3…', 3, 'Taking turns is round-robin. It keeps the piles equal.'],
    ['Member IDs 1 to 50,000 here, 50,001 to 100,000 there', 1, 'Bands of consecutive IDs are ranges.']],
    why: 'List and range make sense when the data has a natural dividing line. Hash and round-robin are for when it doesn’t and you just want an even spread.' },
  { w: 'match', id: 'm1', title: 'How consistent is consistent enough?', pairs: [
    ['Your bank balance after a transfer: every site must agree before anyone reads it', 'Strong consistency'],
    ['The like count on a video: sites may differ for a few seconds', 'Eventual consistency'],
    ['A reply must never appear before the comment it answers', 'Causal consistency']],
    why: 'Stronger consistency costs speed, so designers buy only as much as each piece of data really needs.' },
  { w: 'reveal', id: 'p1', title: 'Lock first, or check later?', q: 'Two situations: (1) the second that tickets for a huge concert go on sale, and (2) a wiki page about a quiet village that gets edited twice a year. Which suits pessimistic concurrency control, which suits optimistic, and why?', a: 'The ticket rush suits <b>pessimistic</b> control: clashes over the same seat are almost certain, so lock the seat before touching it. The quiet wiki suits <b>optimistic</b> control: clashes are so rare that locking would be wasted effort, so skip it and just check at save time that nobody else changed the page.' },
  panels([
    ['👍 Advantages', '<ul><li><b>Faster:</b> data and processing power are spread out and close to the people using them</li><li><b>Easy to grow:</b> just add another site</li><li><b>Local control:</b> each site can look after its own piece</li><li><b>More reliable:</b> if one site fails, others cover for it</li><li>Can keep data inside a country where the law demands it</li></ul>'],
    ['👎 Disadvantages', '<ul><li><b>Complex</b> to design and manage, and it gets worse as it grows</li><li>Keeping every copy consistent (and ACID intact) is hard work</li><li><b>Translation</b> is needed when sites run different systems, which costs processing time</li><li><b>Security:</b> many sites means many places to attack</li><li>Network delays and breaks between sites</li></ul>']
  ]),
  clue('ACID across the world', `<p>A transaction that touches several sites is trickier: what if Singapore saves its half and São Paulo crashes? The answer is to work in <b>two phases</b>. One server acts as the <b>coordinator</b> and the others are <b>workers</b>. First everyone <em>does</em> the work without making it permanent (data is locked, the start time is logged) and votes. Then, only if every single worker voted yes, everyone <em>commits</em>. One “no” and everybody rolls back. All sites always reach the same decision, which keeps atomicity alive across the planet. It also adds delay, which is why many global systems save it for things like money and let like counts be merely “eventually consistent”.</p>`),
  { w: 'order', id: 'o1', title: 'Two sites, one decision', q: 'A member in Singapore transfers a guest pass to a friend in Lisbon, so two sites must change together. Put the steps in order.', items: [
    'The coordinator sends the transaction to the Singapore and Lisbon servers',
    'Each worker locks its rows and does the work, without making it permanent yet',
    'Each worker votes: “yes, I can commit” or “no, something went wrong”',
    'The coordinator counts the votes. All yes, so it tells everyone to commit',
    'Both workers make the change permanent, release their locks and report back'],
    why: 'If even one worker had voted no, the coordinator would have told every site to roll back. Nobody commits alone.' },
  { w: 'quiz', id: 'q1', title: 'Design decision', q: 'Brazilian users complain that the app is slow. The data lives only in Singapore. Which feature helps most?', options: ['Replicate the data to a site in South America', 'Add an index to the columns searched most often', 'Normalize all the tables to third normal form', 'Give the Singapore server more memory and a faster CPU'], answer: 0, why: 'Placing copies or partitions of the data near users reduces network latency.', hints: [null, 'An index speeds up searching inside the database. The delay here is on the journey to Brazil and back.', 'Normalizing tidies up redundancy. The problem here is distance.', 'A faster server answers sooner once a request arrives. The request still has to cross half the world.'] },
  { w: 'quiz', id: 'q2', title: 'Nobody noticed', q: 'At 2 am a server in Frankfurt dies. A backup takes over so smoothly that not one user sees an error. Which kind of transparency is that?', options: ['Location transparency', 'Access transparency', 'Failure transparency', 'Concurrency transparency'], answer: 2,
    hints: ['Location transparency is about not needing to know where data lives. Here something actually broke.', 'Access transparency means local and remote data are used the same way. What was hidden this time?', null, 'Concurrency transparency hides other users from you. What was hidden here was a breakdown.'],
    why: 'The fault happened, but the system hid it from users. That’s failure transparency, and it relies on replication to have a spare copy ready.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Some countries require citizens’ data to stay inside their borders. What are the arguments for and against these data-localization laws?' }
]);
