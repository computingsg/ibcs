/* A3 Databases: The Living Library */
const LIB_DB = `
CREATE TABLE Student (student_id INTEGER PRIMARY KEY, name TEXT NOT NULL, grade INTEGER, house TEXT);
CREATE TABLE Book (book_id INTEGER PRIMARY KEY, title TEXT NOT NULL, author TEXT, genre TEXT, year INTEGER, copies INTEGER DEFAULT 1);
CREATE TABLE Loan (loan_id INTEGER PRIMARY KEY, student_id INTEGER REFERENCES Student(student_id), book_id INTEGER REFERENCES Book(book_id), loan_date TEXT, due_date TEXT, returned INTEGER DEFAULT 0);
INSERT INTO Student VALUES (1,'Mira Tan',11,'Phoenix'),(2,'Arjun Nair',11,'Dragon'),(3,'Siti Rahman',12,'Phoenix'),(4,'Diego Lopez',12,'Tiger'),(5,'Mei Ling Goh',11,'Tiger'),(6,'Kwame Mensah',12,'Dragon'),(7,'Aiko Sato',11,'Phoenix');
INSERT INTO Book VALUES (1,'The Code Breaker','Walter Isaacson','Science',2021,2),(2,'Hello World','Hannah Fry','Science',2018,3),(3,'Klara and the Sun','Kazuo Ishiguro','Fiction',2021,2),(4,'The Midnight Library','Matt Haig','Fiction',2020,4),(5,'Invisible Women','Caroline Criado Perez','Society',2019,1),(6,'Weapons of Math Destruction','Cathy O''Neil','Society',2016,2),(7,'The Pragmatic Programmer','Hunt and Thomas','Computing',1999,1),(8,'Python Crash Course','Eric Matthes','Computing',2019,3);
INSERT INTO Loan VALUES (1,1,2,'2026-11-02','2026-11-16',1),(2,1,6,'2026-11-20','2026-12-04',0),(3,2,8,'2026-11-05','2026-11-19',1),(4,3,4,'2026-11-28','2026-12-12',0),(5,4,7,'2026-10-15','2026-10-29',0),(6,5,3,'2026-12-01','2026-12-15',0),(7,6,1,'2026-11-11','2026-11-25',1),(8,2,6,'2026-12-03','2026-12-17',0),(9,7,8,'2026-12-05','2026-12-19',0),(10,1,8,'2026-12-10','2026-12-24',0);
`;

/* ===================== A3.1 Database fundamentals ===================== */
CASE('A3.1.1', [
  story(`<p>The school library still runs on one giant spreadsheet. Mira finds the same student typed three different ways (“Mira Tan”, “Tan Mira”, “M. Tan”), a book marked “returned” and “overdue” at the same time, and Bit accidentally deleting a row that held the only record of a book. “Case number one,” says Bit, “is <em>why spreadsheets break</em>.”</p>`),
  `<p>A <span class="keyterm">relational database</span> stores data in <b>tables</b> (relations) of rows and columns, linked to each other through shared key values. A <b>database management system (DBMS)</b> such as MySQL, PostgreSQL or SQLite manages the data, enforces rules and answers queries.</p>`,
  terms([
    ['Table (relation)', 'Holds data about one kind of thing (entity), e.g. Student.'],
    ['Record (row, tuple)', 'One item, e.g. one particular student.'],
    ['Field (column, attribute)', 'One property, e.g. name or grade.'],
    ['Primary key', 'A field (or fields) whose value uniquely identifies each record, e.g. student_id.'],
    ['Foreign key', 'A field in one table that refers to the primary key of another table, creating a relationship.'],
    ['Composite key', 'A primary key made of two or more fields together.'],
    ['Candidate key', 'Any field (or set of fields) that could serve as the primary key.'],
    ['Relationship', 'A link between tables: one-to-one, one-to-many or many-to-many.']
  ]),
  panels([
    ['✅ Benefits', '<ul><li><b>Less redundancy:</b> data stored once, referenced by keys</li><li><b>Consistency and integrity:</b> rules (keys, constraints) block invalid data</li><li><b>Powerful queries</b> with SQL</li><li><b>Security:</b> permissions per user and table</li><li><b>Concurrency:</b> many users safely at once</li><li><b>Backup and recovery</b></li></ul>'],
    ['⚠️ Limitations', '<ul><li>Needs careful design up front; changing structure later is hard</li><li>Rigid schema: awkward for unstructured data (videos, social posts)</li><li>Joins across huge tables can be slow</li><li>Scaling across many servers is harder than with some NoSQL systems</li><li>Cost and expertise to run a DBMS</li></ul>']
  ]),
  { w: 'match', id: 'm1', title: 'Database vocabulary', pairs: [['student_id in the Student table', 'Primary key'], ['student_id in the Loan table', 'Foreign key'], ['One row describing Siti Rahman', 'Record'], ['The “house” column', 'Field'], ['(student_id, book_id, loan_date) used together as the key', 'Composite key']] },
  { w: 'sql', id: 's1', title: 'Your first look inside', q: 'This is the library database you’ll investigate in this land. Press <b>Run SQL</b> to see all students, then try changing <code>Student</code> to <code>Book</code> or <code>Loan</code>.', setup: LIB_DB, start: 'SELECT * FROM Student;' },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Name three organizations whose databases hold information about you. What would happen if that data were inconsistent?' }
]);

/* ===================== A3.2 Database design ===================== */
CASE('A3.2.1', [
  story(`<p>Before rebuilding the library system, the librarian, a developer and the principal each want to “see the design”. Mira realises they need three different views of the same database. Bit: “That’s exactly what schemas are for.”</p>`),
  `<p>A <span class="keyterm">schema</span> is the blueprint of a database: its entities (tables), attributes (fields), relationships and constraints, but <b>not</b> the actual data. There are three levels:</p>`,
  table(['Schema', 'Describes', 'Audience', 'Library example'], [
    ['<b>Conceptual</b>', 'The big picture: what entities exist and how they relate, independent of any technology', 'Stakeholders, users', '“Students borrow Books; each Loan links one Student to one Book.”'],
    ['<b>Logical</b>', 'Tables, fields, keys, data types and relationships in a particular data model (relational), still independent of the DBMS product', 'Designers, developers', 'Student(<u>student_id</u>, name, grade, house), Loan(<u>loan_id</u>, student_id FK, book_id FK, …)'],
    ['<b>Physical</b>', 'How data is actually stored: files, indexes, partitions, storage engine, exact types for a specific DBMS', 'Database administrators', 'Loan stored in InnoDB, index on due_date, VARCHAR(80) for names']
  ]),
  { w: 'bins', id: 'b1', title: 'Which schema level?', bins: ['Conceptual', 'Logical', 'Physical'], items: [['A diagram showing “Teacher teaches Class”', 0], ['Book(book_id PK, title, author_id FK)', 1], ['An index on Loan.due_date to speed up overdue searches', 2], ['Data stored across two SSDs in partitions by year', 2], ['Deciding that each loan has exactly one book', 0], ['Choosing INTEGER for grade and TEXT for name', 1]] },
  { w: 'reflect', id: 'r', lp: 'communicator', q: 'Why would showing the physical schema to the principal be a bad idea? How does each level help a different audience?' }
]);

CASE('A3.2.2', [
  story(`<p>Mira sketches the library on a whiteboard: boxes for things, lines for links, little symbols on the ends. Bit calls it an <b>ERD</b> and says the symbols tell a story: “One student can have many loans. Each loan belongs to exactly one student.”</p>`),
  `<p>An <span class="keyterm">entity relationship diagram (ERD)</span> shows entities (as boxes), their attributes, and the relationships between them, including <b>cardinality</b> (one-to-one, one-to-many, many-to-many) and often <b>optionality</b> (must there be a related record?).</p>`,
  fig(`<svg viewBox="0 0 820 215" role="img" aria-label="ERD: Student one-to-many Loan many-to-one Book">
  ${[['Student', 20, ['🔑 student_id', 'name', 'grade', 'house']], ['Loan', 330, ['🔑 loan_id', '🔗 student_id (FK)', '🔗 book_id (FK)', 'loan_date', 'due_date', 'returned']], ['Book', 640, ['🔑 book_id', 'title', 'author', 'genre', 'year']]].map(([n, x, fs]) => `<rect x="${x}" y="20" width="160" height="${40 + fs.length * 26}" rx="12" fill="#fff" stroke="#14B8A6" stroke-width="3"/><rect x="${x}" y="20" width="160" height="36" rx="12" fill="#14B8A6"/><text x="${x + 80}" y="44" text-anchor="middle" fill="#fff" font-weight="900">${n}</text>${fs.map((f, i) => `<text x="${x + 12}" y="${78 + i * 26}" font-size="13">${f}</text>`).join('')}`).join('')}
  <line x1="180" y1="110" x2="330" y2="110" stroke="#24213a" stroke-width="2.5"/><line x1="190" y1="100" x2="190" y2="120" stroke="#24213a" stroke-width="2.5"/><line x1="198" y1="100" x2="198" y2="120" stroke="#24213a" stroke-width="2.5"/><path d="M330 100 L314 110 L330 120" fill="none" stroke="#24213a" stroke-width="2.5"/><circle cx="306" cy="110" r="5" fill="#fff" stroke="#24213a" stroke-width="2"/>
  <line x1="490" y1="110" x2="640" y2="110" stroke="#24213a" stroke-width="2.5"/><path d="M490 100 L506 110 L490 120" fill="none" stroke="#24213a" stroke-width="2.5"/><line x1="630" y1="100" x2="630" y2="120" stroke="#24213a" stroke-width="2.5"/><line x1="622" y1="100" x2="622" y2="120" stroke="#24213a" stroke-width="2.5"/>
  <g font-size="12" text-anchor="middle" fill="#4a4566"><text x="255" y="82">one student :</text><text x="255" y="97">zero or many loans</text><text x="565" y="82">many loans :</text><text x="565" y="97">one book</text></g>
  </svg>`, 'Crow’s foot notation: || means exactly one, the crow’s foot means many, ○ means optional (zero allowed).'),
  clue('Taming many-to-many', `<p>Students borrow many books and books are borrowed by many students: a <b>many-to-many</b> relationship. Relational databases can’t store that directly, so we add a <b>link (junction) entity</b>, here <b>Loan</b>, which turns it into two one-to-many relationships. Bonus: the link table can store facts about the relationship itself, like loan dates.</p>`),
  { w: 'bins', id: 'b1', title: 'Spot the cardinality', bins: ['One-to-one', 'One-to-many', 'Many-to-many'], items: [['Country ↔ capital city', 0], ['Form teacher ↔ students in their form class', 1], ['Students ↔ CCAs (clubs)', 2], ['Customer ↔ orders at a hawker stall app', 1], ['Person ↔ passport (current)', 0], ['Songs ↔ playlists', 2]] },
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
    ['BOOLEAN', 'True / false', 'returned = TRUE', 'Some DBMSs store it as 0/1'],
    ['DATE / TIME / DATETIME', 'Dates and times', 'due_date = 2026-12-24', 'Allows date maths like “overdue by 3 days”']
  ]),
  { w: 'bins', id: 'b1', title: 'Pick the best data type', bins: ['INTEGER', 'DECIMAL', 'VARCHAR', 'BOOLEAN', 'DATE'], items: [['Number of pages in a book', 0], ['Library fine in dollars and cents', 1], ['Student phone number', 2], ['Has the book been returned?', 3], ['Date of birth', 4], ['Postal code (Singapore: 6 digits, may start with 0)', 2], ['Year group (9 to 13)', 0]] },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Have you ever seen data mangled because of a type mistake (e.g. Excel turning a code into a date)? What would have prevented it?' }
]);

CASE('A3.2.4', [
  story(`<p>Design done; time to build! Mira writes her first <code>CREATE TABLE</code> statements. Bit adds a challenge: “Make the database refuse silly data all by itself.”</p>`),
  `<p>Constructing a table means choosing its <b>name</b>, <b>fields</b> and <b>data types</b>, a <b>primary key</b>, any <b>foreign keys</b> to other tables, and <b>constraints</b> such as <code>NOT NULL</code>, <code>UNIQUE</code>, <code>DEFAULT</code> and <code>CHECK</code>.</p>`,
  { w: 'code', src: `CREATE TABLE Club (\n    club_id     INTEGER PRIMARY KEY,\n    name        VARCHAR(60) NOT NULL UNIQUE,\n    room        CHAR(4),\n    max_members INTEGER CHECK (max_members > 0)\n);\n\nCREATE TABLE Membership (\n    student_id INTEGER REFERENCES Student(student_id),\n    club_id    INTEGER REFERENCES Club(club_id),\n    role       VARCHAR(20) DEFAULT 'member',\n    PRIMARY KEY (student_id, club_id)          -- composite key\n);`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Build the Club tables', q: 'Run the CREATE statements below, then try inserting a club with <code>max_members = 0</code> (uncomment the last line). What does the database do?', setup: LIB_DB,
    start: `CREATE TABLE Club (\n  club_id INTEGER PRIMARY KEY,\n  name VARCHAR(60) NOT NULL UNIQUE,\n  room CHAR(4),\n  max_members INTEGER CHECK (max_members > 0)\n);\nINSERT INTO Club VALUES (1, 'Robotics', 'L201', 24);\nINSERT INTO Club VALUES (2, 'Debate', 'B105', 16);\nSELECT * FROM Club;\n-- INSERT INTO Club VALUES (3, 'Chess', 'C001', 0);` },
  { w: 'quiz', id: 'q1', title: 'Integrity check', q: 'With <code>PRAGMA foreign_keys</code> on, what happens if you insert a Loan for <code>student_id = 99</code>, who doesn’t exist?', options: ['The DBMS rejects it: referential integrity', 'It is accepted and a blank student is created', 'Student 99 is automatically deleted', 'The Loan table is dropped'], answer: 0, why: 'A foreign key must match an existing primary key (or be NULL). This is referential integrity: no loans for imaginary students!' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Constraints make the database stop people entering bad data. Why is it better to enforce rules in the database itself rather than trusting every app that uses it?' }
]);

CASE('A3.2.5', [
  story(`<p>Mira finds an old “mega-table” where each row has a student, their house, and a list of all their books in one cell: “Klara and the Sun, Hello World”. Changing a house name means editing 40 rows; deleting the last loan of a book deletes the book itself. Bit names the culprits: <b>update, insertion and deletion anomalies</b>. The cure: <b>normalization</b>.</p>`),
  `<p><span class="keyterm">Normalization</span> organizes tables to reduce redundancy and prevent anomalies, by applying a series of normal forms:</p>`,
  table(['Normal form', 'Rule', 'Mira’s plain-English version'], [
    ['<b>1NF</b> First normal form', 'Every field holds a single (atomic) value; no repeating groups; each record is unique (has a primary key)', '“One fact per cell, no lists, no duplicate rows.”'],
    ['<b>2NF</b> Second normal form', 'In 1NF, and every non-key attribute depends on the <b>whole</b> primary key (no partial dependency on part of a composite key)', '“If the key has two parts, every field must need both parts.”'],
    ['<b>3NF</b> Third normal form', 'In 2NF, and no non-key attribute depends on another non-key attribute (no transitive dependency)', '“Every field depends on the key, the whole key, and nothing but the key.”']
  ]),
  { w: 'bins', id: 'b1', title: 'Which rule is broken?', bins: ['Breaks 1NF', 'Breaks 2NF', 'Breaks 3NF'], items: [
    ['A “subjects” field containing “Maths, Physics, CS”', 0],
    ['Loan(<u>student_id, book_id</u>, student_name, loan_date): student_name depends only on student_id', 1],
    ['Student(<u>student_id</u>, name, house, house_colour): house_colour depends on house', 2],
    ['Columns phone1, phone2, phone3 for a person', 0],
    ['Order(<u>order_id, item_id</u>, quantity, item_price): item_price depends only on item_id', 1],
    ['Book(<u>book_id</u>, title, publisher, publisher_country)', 2]] },
  { w: 'match', id: 'm1', title: 'Name the anomaly', pairs: [['Renaming a house means changing hundreds of rows, and missing one leaves the data inconsistent', 'Update anomaly'], ['You can’t record a new book until someone borrows it', 'Insertion anomaly'], ['Deleting the only loan of a book also erases the book’s details', 'Deletion anomaly']] },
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
    '3NF: manager depends on outlet → Outlet(<u>outlet_id</u>, name, manager)'] },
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
  { w: 'bins', id: 'b1', title: 'Normalize or denormalize?', bins: ['Keep it normalized', 'Denormalize'], items: [['A bank’s live account balances (many writes, must be exact)', 0], ['A monthly sales report read by 500 managers', 1], ['An online shop’s product catalogue page that loads millions of times a day', 1], ['A hospital’s patient medication records', 0], ['A data warehouse for trend analysis', 1]] },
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
  { w: 'bins', id: 'b1', title: 'Which SQL language?', bins: ['DDL', 'DML', 'DCL', 'TCL'], items: [['CREATE TABLE Club (…)', 0], ['SELECT title FROM Book', 1], ['GRANT SELECT ON Book TO librarian', 2], ['ROLLBACK', 3], ['ALTER TABLE Book ADD isbn TEXT', 0], ['DELETE FROM Loan WHERE returned = 1', 1], ['REVOKE DELETE ON Loan FROM student_helper', 2], ['COMMIT', 3]] },
  { w: 'sql', id: 's1', title: 'Use DDL to grow the database', q: 'The librarian wants to store ISBNs. Add a column with <code>ALTER TABLE</code>, then view the books.', setup: LIB_DB, start: `ALTER TABLE Book ADD COLUMN isbn TEXT;\nSELECT * FROM Book;` },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'DCL lets you give each person only the access they need. Who should be allowed to DELETE loans in a school library system, and why?' }
]);

CASE('A3.3.2', [
  story(`<p>Case files arrive: “Who borrowed <em>Weapons of Math Destruction</em>?”, “Which Phoenix house students have books out?”, “Which loans are overdue?” Answering them means combining tables. Mira picks up her magnifying glass: <code>SELECT … FROM … JOIN … WHERE …</code>.</p>`),
  `<p>A query between two tables uses a <b>join</b> on the matching key fields:</p>`,
  { w: 'code', src: `SELECT Student.name, Book.title          -- which columns\nFROM Loan                                  -- start table\nJOIN Student ON Loan.student_id = Student.student_id   -- match keys\nJOIN Book    ON Loan.book_id    = Book.book_id\nWHERE Book.genre = 'Society'               -- filter rows\nORDER BY Student.name;                     -- sort`, lang: 'sql', run: false },
  terms([['SELECT … FROM', 'Choose columns and tables.'], ['WHERE', 'Filter rows: =, &lt;&gt;, &gt;, &lt;, AND, OR, NOT, BETWEEN, IN, LIKE ‘Ki%’'], ['JOIN … ON', 'Combine rows from two tables where keys match (INNER JOIN).'], ['ORDER BY … ASC/DESC', 'Sort results.'], ['DISTINCT', 'Remove duplicate rows.']]),
  { w: 'sql', id: 's1', title: 'Case 1: who borrowed it?', q: 'Find the <b>names</b> of students who borrowed the book <em>Weapons of Math Destruction</em>.', setup: LIB_DB, start: `SELECT Student.name\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE Book.title = '';`, check: `SELECT Student.name FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Book.title = 'Weapons of Math Destruction';`, hint: 'Fill in the title inside the quotes, exactly as it appears in the Book table.' },
  { w: 'sql', id: 's2', title: 'Case 2: overdue alert', q: 'Today is <b>2026-12-19</b>. List the <b>name</b> and <b>title</b> for every loan that is not returned (<code>returned = 0</code>) and whose <code>due_date</code> is before today.', setup: LIB_DB, start: `SELECT Student.name, Book.title\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\nJOIN Book ON Loan.book_id = Book.book_id\nWHERE ...;`, check: `SELECT Student.name, Book.title FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Loan.returned = 0 AND Loan.due_date < '2026-12-19';`, hint: 'You need two conditions joined with AND. Dates in YYYY-MM-DD text compare correctly with &lt;.' },
  { w: 'sql', id: 's3', title: 'Case 3: house detective', q: 'List the <b>titles</b> (no duplicates) of books currently borrowed (not returned) by students in <b>Phoenix</b> house, sorted A to Z.', setup: LIB_DB, start: `SELECT DISTINCT Book.title\nFROM ...`, check: `SELECT DISTINCT Book.title FROM Loan JOIN Student ON Loan.student_id = Student.student_id JOIN Book ON Loan.book_id = Book.book_id WHERE Student.house = 'Phoenix' AND Loan.returned = 0 ORDER BY Book.title;` },
  { w: 'reflect', id: 'r', lp: 'risktaker', q: 'Which query took you the most attempts? What did each error message teach you?' }
]);

CASE('A3.3.3', [
  story(`<p>A new book arrives, Siti returns <em>The Midnight Library</em>, and a duplicate test loan needs removing. Mira’s job: keep the data true to the real world. Bit warns: “UPDATE and DELETE without a WHERE clause are the most dangerous words in SQL.”</p>`),
  { w: 'code', src: `INSERT INTO Book (book_id, title, author, genre, year, copies)\nVALUES (9, 'Atomic Habits', 'James Clear', 'Self-help', 2018, 2);\n\nUPDATE Loan SET returned = 1\nWHERE loan_id = 4;                 -- ALWAYS check your WHERE!\n\nDELETE FROM Loan\nWHERE loan_id = 10;`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Mission: update the records', q: 'Do all three jobs: (1) INSERT book 9, <em>Atomic Habits</em> by James Clear, genre Self-help, 2018, 2 copies; (2) mark loan 4 as returned; (3) delete loan 10. The checker compares your whole database to the expected one.', setup: LIB_DB, start: `-- write your INSERT, UPDATE and DELETE here\n`, check: `INSERT INTO Book VALUES (9,'Atomic Habits','James Clear','Self-help',2018,2); UPDATE Loan SET returned = 1 WHERE loan_id = 4; DELETE FROM Loan WHERE loan_id = 10;`, checkAfter: `SELECT (SELECT COUNT(*) FROM Book WHERE book_id=9 AND title='Atomic Habits' AND author='James Clear' AND copies=2), (SELECT returned FROM Loan WHERE loan_id=4), (SELECT COUNT(*) FROM Loan), (SELECT SUM(returned) FROM Loan);`, hint: 'Check spelling inside quotes, and that only loan 4 changed and only loan 10 was deleted.' },
  { w: 'quiz', id: 'q1', title: 'Disaster drill', q: 'Someone runs <code>UPDATE Student SET house = \'Tiger\';</code> What happens?', options: ['Every student is moved to Tiger house', 'Only the first student changes', 'Nothing, because there is no WHERE', 'An error occurs'], answer: 0, why: 'Without WHERE, UPDATE affects every row. Always write the WHERE first, and test with a SELECT using the same condition.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Data changes affect real people (a wrong fine, a lost record). What habits would make you a trustworthy database operator?' }
]);

CASE('A3.3.4', [
  story(`<p>The principal wants numbers for the end-of-year report: How many loans? Which genre is most popular? Which house reads the most? Bit cracks its knuckles: “Time for aggregate functions.”</p>`),
  terms([['COUNT()', 'How many rows (or non-null values).'], ['SUM()', 'Total of a numeric column.'], ['AVG()', 'Average (mean).'], ['MIN() / MAX()', 'Smallest / largest value.'], ['GROUP BY', 'Calculate the aggregate separately for each group.'], ['HAVING', 'Filter groups after aggregating (WHERE filters rows before).']]),
  { w: 'code', src: `SELECT genre, COUNT(*) AS books, SUM(copies) AS total_copies\nFROM Book\nGROUP BY genre\nHAVING COUNT(*) >= 2\nORDER BY total_copies DESC;`, lang: 'sql', run: false },
  { w: 'sql', id: 's1', title: 'Which house reads most?', q: 'Show each <b>house</b> and the <b>number of loans</b> made by its students, as two columns, most loans first.', setup: LIB_DB, start: `SELECT Student.house, COUNT(*) AS loans\nFROM Loan\nJOIN Student ON Loan.student_id = Student.student_id\n...`, check: `SELECT Student.house, COUNT(*) FROM Loan JOIN Student ON Loan.student_id = Student.student_id GROUP BY Student.house ORDER BY COUNT(*) DESC;`, hint: 'Add GROUP BY Student.house and ORDER BY loans DESC.' },
  { w: 'sql', id: 's2', title: 'Average book age', q: 'Find the <b>average publication year</b> of books in each genre, but only for genres with <b>more than one book</b>. Two columns: genre and average year.', setup: LIB_DB, start: `SELECT genre, AVG(year)\nFROM Book\n...`, check: `SELECT genre, AVG(year) FROM Book GROUP BY genre HAVING COUNT(*) > 1;` },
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
  { w: 'match', id: 'm1', title: 'ACID in action', pairs: [['A crash halfway through a transfer leaves both accounts untouched', 'Atomicity'], ['A rule says stock can never go below zero, and every transaction respects it', 'Consistency'], ['Two cashiers selling the last concert ticket at once: only one succeeds', 'Isolation'], ['Your exam grade, once saved, survives a server reboot', 'Durability']] },
  clue('ACID: worth the cost?', `<p><b>Advantages:</b> reliable, trustworthy data, essential for banking, bookings and healthcare. <b>Disadvantages:</b> locking and logging add overhead, which can slow very high-volume or globally distributed systems. Some NoSQL systems relax ACID for speed and scale (“eventual consistency”).</p>`),
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Which apps you use must be fully ACID? Which could tolerate a few seconds of inconsistency (e.g. a like count)?' }
]);

/* ===================== A3.4 Alternative databases and data warehouses ===================== */
CASE('A3.4.1', [
  story(`<p>Mira’s friend works on a food-delivery app. Its menus change shape constantly, riders’ locations update every second, and orders must never be lost. “We don’t use just one database,” her friend laughs. “We use four!”</p>`),
  { w: 'cards', id: 'c1', title: 'Database zoo', cards: [
    ['🧾 NoSQL', 'Non-relational databases with flexible schemas: <b>document</b> (MongoDB: JSON-like records), <b>key-value</b> (Redis), <b>column-family</b> (Cassandra), <b>graph</b> (Neo4j: social networks, recommendations). Scale out across many servers; good for big, fast-changing, varied data.'],
    ['☁️ Cloud databases (database as a service)', 'Run and managed by a cloud provider (e.g. Amazon RDS, Google Cloud SQL, Firebase). No hardware to maintain; scales on demand; pay as you go; depends on the provider and internet.'],
    ['🗺️ Spatial databases', 'Store and query geographic data: points, lines, polygons. “Find all hawker centres within 1 km” (PostGIS). Used by maps, ride-hailing and urban planning.'],
    ['⚡ In-memory databases', 'Keep data in RAM rather than on disk for microsecond access (Redis, SAP HANA). Great for caching, leaderboards and real-time analytics; need persistence strategies because RAM is volatile.']] },
  { w: 'bins', id: 'b1', title: 'Which database for the job?', bins: ['Relational', 'NoSQL document', 'Graph', 'Spatial', 'In-memory'], items: [['Payments and order totals that must be exact', 0], ['Restaurant menus with very different structures', 1], ['“Friends of friends who like the same food”', 2], ['Nearest available rider to the customer', 3], ['Live leaderboard for a game updated 10,000 times per second', 4]] },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Relational databases have been around since the 1970s. Is newer always better? What might we lose by abandoning the relational model?' }
]);

CASE('A3.4.2', [
  story(`<p>A supermarket chain has separate databases for tills, online orders, stock and loyalty cards. The CEO asks, “Do rainy days change what people buy in the east vs the west?” Nobody can answer quickly. Mira suggests building a <b>data warehouse</b>.</p>`),
  `<p>A <span class="keyterm">data warehouse</span> is a central repository that collects historical data from many sources, cleaned and organized for analysis and reporting, not for day-to-day transactions.</p>`,
  table(['Objective', 'What it means'], [
    ['Integration', 'Combine data from many systems (sales, stock, web, weather) into one consistent structure'],
    ['Historical analysis', 'Keep years of data (time-variant) to spot trends'],
    ['Non-volatile', 'Data is loaded and read, rarely changed, so reports are stable'],
    ['Subject-oriented', 'Organized around business subjects (sales, customers) rather than applications'],
    ['Business intelligence', 'Fast, complex queries and dashboards to support decisions']
  ]),
  clue('ETL: how data gets in', `<p><b>Extract</b> data from source systems → <b>Transform</b> it (clean errors, convert formats, remove duplicates, combine) → <b>Load</b> it into the warehouse, usually on a schedule (e.g. nightly).</p>`),
  { w: 'order', id: 'o1', title: 'Build the pipeline', items: ['Extract yesterday’s sales from 120 till databases', 'Transform: convert all prices to SGD, fix product codes, remove duplicate rows', 'Load the clean data into the warehouse', 'Analysts run reports and dashboards on the warehouse'] },
  { w: 'reflect', id: 'r', lp: 'knowledgeable', q: 'How is a data warehouse different from the library database you built earlier? Think about who uses each, and how often data changes.' }
]);

CASE('A3.4.3', [
  story(`<p>With the warehouse ready, the supermarket’s analysts start slicing and dicing: sales by region by month by product. Then the data-mining algorithms find something surprising: customers who buy durians on Fridays also buy… ice cream.</p>`),
  `<p><span class="keyterm">Online analytical processing (OLAP)</span> lets analysts explore multidimensional data quickly. Data is arranged in a <b>cube</b> with dimensions (time, region, product) and measures (sales, profit).</p>`,
  table(['OLAP operation', 'What it does', 'Example'], [['Roll-up', 'Summarize to a higher level', 'Daily → monthly sales'], ['Drill-down', 'Go into more detail', 'Country → city → store'], ['Slice', 'Fix one dimension to a value', 'Only 2026 data'], ['Dice', 'Select a sub-cube on several dimensions', 'Drinks, in the east, in Q3'], ['Pivot', 'Rotate the view', 'Swap rows and columns']]),
  `<p><span class="keyterm">Data mining</span> uses algorithms to discover hidden patterns in large data sets automatically:</p>`,
  { w: 'match', id: 'm1', title: 'Data mining techniques', pairs: [
    ['Sorting emails into spam / not spam using labelled examples', 'Classification'],
    ['Grouping customers with similar shopping habits without predefined labels', 'Clustering'],
    ['Predicting next month’s sales figure', 'Regression'],
    ['“People who buy bread often buy kaya”', 'Association rule discovery'],
    ['“Customers who buy a phone often buy a case within a week”', 'Sequential pattern discovery'],
    ['Flagging a credit card used in two countries within an hour', 'Anomaly detection']] },
  { w: 'apriori', id: 's1', title: 'Basket detective', q: 'Explore rules in these breakfast baskets. Find a rule with high confidence <em>and</em> lift above 1.' },
  { w: 'reflect', id: 'r', lp: 'principled', q: 'Loyalty cards let shops mine your purchases. What patterns would you be uncomfortable with a company discovering about you?' }
]);

CASE('A3.4.4', [
  story(`<p>A global messaging app has users in Singapore, Brazil and Germany. Storing everything in one data centre would make Brazilians wait and would break if that centre flooded. So the database is spread across continents, yet it still behaves like one. How?</p>`),
  `<p>A <span class="keyterm">distributed database</span> stores data across multiple sites (servers or data centres) connected by a network, managed so that users see one logical database.</p>`,
  { w: 'cards', id: 'c1', title: 'Features of distributed databases', cards: [
    ['✂️ Data partitioning (sharding)', 'Split data across sites, e.g. by region or by user ID range, so each site handles part of the load.'],
    ['📑 Replication', 'Keep copies of data at several sites for speed (read locally) and fault tolerance.'],
    ['🙈 Distribution transparency', 'Users and apps don’t need to know where data physically lives.'],
    ['🛟 Fault tolerance', 'If one site fails, others carry on with replicated data.'],
    ['🌍 Global query processing', 'A query may be split, run at several sites, and the results combined.'],
    ['🔐 Data security', 'Each site and the links between them must be secured; data may need to stay in certain countries by law.']] },
  panels([
    ['👍 Advantages', '<ul><li>Faster local access</li><li>Scales by adding sites</li><li>No single point of failure</li><li>Can meet data-location laws</li></ul>'],
    ['👎 Disadvantages', '<ul><li>Complex to design and manage</li><li>Keeping replicas consistent is hard</li><li>Network delays and partitions</li><li>Larger attack surface</li></ul>']
  ]),
  clue('ACID across the world', `<p>Keeping ACID guarantees when a transaction touches several sites needs coordination protocols (such as two-phase commit), which adds delay. Many global systems choose a balance: strong consistency for money, “eventual consistency” for things like likes and view counts.</p>`),
  { w: 'quiz', id: 'q1', title: 'Design decision', q: 'Brazilian users complain that the app is slow. The data lives only in Singapore. Which feature helps most?', options: ['Replicate (and/or partition) data to a site in South America', 'Add more columns to tables', 'Normalize to 3NF', 'Use a bigger monitor'], answer: 0, why: 'Placing copies or partitions of the data near users reduces network latency.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Some countries require citizens’ data to stay inside their borders. What are the arguments for and against these data-localization laws?' }
]);
