# Takes what unit A3.3.1 prints from the rows of the cards (cards.json) and from the laptop of slips.py, checks it, and
# writes it to books/typeset/gen/a3-0301.json.
#
#   python3 books/code/make_a3_0301_data.py
#
# Only what is printed on the pages goes into that file: the slips of the worked example with their three numbers, the
# table of the four languages, and the statements that the questions ask about. Answers to the questions are not made
# here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
import picture_cards as pc
from slips import LANGUAGES, NAMES, Laptop, first_word, language

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0301.json'


def noon():
    """The book as it stands on the second Saturday at noon."""
    return Laptop(pc.database())


def small(create, rows=()):
    """A database with one table of its own, for a question that is not about the cards."""
    laptop = Laptop()
    laptop.do(create)
    for r in rows:
        laptop.do(r)
    laptop.do('COMMIT;')
    return laptop


book = noon().count()
assert book == (len(pc.TABLES), sum(len(pc.columns(t)) for t in pc.TABLES), sum(len(pc.rows(t)) for t in pc.TABLES))

# ---- the worked example: six slips, and the three numbers after each of them
TOUCHES = {'DDL': 'the shape', 'DML': 'the rows', 'DCL': 'the rights', 'TCL': 'the moment'}
SLIPS = [
    (['CREATE TABLE Idea', '  (title VARCHAR(30), votes INTEGER);'], 'the shape', 'a new table, still empty'),
    (["INSERT INTO Idea VALUES ('a test', 0);"], 'the rows', 'one more'),
    (['COMMIT;'], 'the moment', 'slip 2 now counts for good'),
    (['DELETE FROM Idea;'], 'the rows', 'none left, the table stays'),
    (['DROP TABLE Idea;'], 'the shape', 'the table is gone'),
    (['GRANT SELECT ON Card TO board;'], 'the rights', 'board may read Card'),
]
laptop, example = noon(), []
for lines, touches, says in SLIPS:
    sql, before = ' '.join(lines), laptop.count()
    laptop.do(sql)
    now = laptop.count()
    assert TOUCHES[language(sql)] == touches
    example.append(dict(sql=lines, now=list(now), new=[a != b for a, b in zip(before, now)], touches=touches, says=says))
assert laptop.count() == book and laptop.may('board', 'SELECT title FROM Card') and not laptop.may('board', 'DELETE FROM Card')
# after slip 4 the next idea goes in, after slip 5 it does not
for slips, goes_in in ((4, True), (5, False)):
    trial = noon()
    for lines, *_ in SLIPS[:slips]:
        trial.do(' '.join(lines))
    try:
        trial.do("INSERT INTO Idea VALUES ('Ice-cream cart', 1);")
        went = True
    except Exception as stop:
        went = False
        assert 'no such table' in str(stop)
    assert went == goes_in
TURN = 'ALTER TABLE Want ADD since DATE;'
trial = noon()
trial.do(TURN)
assert trial.count() != book

# ---- what you have to know: the thirteen first words
four = [dict(short=k, long=NAMES[k], touches=t, words=list(LANGUAGES[k])) for k, t in
        (('DDL', 'the shape: tables, columns'), ('DML', 'the rows'), ('DCL', 'the rights of a login'), ('TCL', 'the moment when it counts'))]

# ---- question 1: six people, six wishes
WISHES = [('Paati', 'Which cards show food?'), ('Kakak', 'I do not want the gecko any more. Take my wish out.'),
          ('The organizer', 'In Series, also keep the day each one came out.'), ('The friend', 'From today the other helper may correct copies.'),
          ('Uncle', 'Copy 101 got wet. It is worn now.'), ('You', 'All that I typed since the last COMMIT is wrong. Undo it.')]
assert pc.find('Want', collector_id=pc.find('Collector', called='Kakak')[0]['collector_id'], card_no='007')
assert pc.find('Copy', copy_id=101)[0]['state'] == 'good' and pc.called(pc.find('Copy', copy_id=101)[0]['owner']) == 'Uncle'

# ---- question 2: five new slips at noon
TRACE = [['ALTER TABLE Card ADD note VARCHAR(40);'], ["INSERT INTO Collector", "VALUES (7, 'Uncle', '28');"], ['SELECT title FROM Card', "WHERE series = 'Food';"],
         ['DELETE FROM Want', "WHERE card_no = '007';"], ['CREATE TABLE Helper (helper_id INTEGER,', '  called VARCHAR(20), since DATE);']]
laptop = noon()
for lines in TRACE:
    laptop.do(' '.join(lines))
assert not pc.find('Collector', collector_id=7)

# ---- question 3: COMMIT and ROLLBACK between single changes. Every line works
MOMENTS = ["INSERT INTO Want VALUES (2, '012');", 'COMMIT;', 'DELETE FROM Want WHERE collector_id = 6;', "INSERT INTO Want VALUES (1, '034');", 'ROLLBACK;',
           "INSERT INTO Want VALUES (3, '019');", 'COMMIT;', 'ROLLBACK;']
ASKED = [3, 5, 8]
laptop, seen = noon(), []
for i, sql in enumerate(MOMENTS, 1):
    laptop.do(sql)
    if i in ASKED:
        seen.append(laptop.rows('Want'))
assert len(set(seen)) == len(ASKED)

# ---- question 4: a trial at noon, and the gecko has been at it
TRIAL = ['SELECT * FROM Want;', 'TRUNCATE TABLE Want;', 'SELECT * FROM Want;', 'ROLLBACK;', 'SELECT * FROM Want;']
laptop = noon()
for sql in TRIAL:
    laptop.do(sql)

# ---- question 5: the logins of a baking contest
SCORE = ('cake_no', 'judge_no', 'points')
RIGHTS = ['GRANT INSERT ON Score TO judge1;', 'GRANT SELECT, INSERT, UPDATE ON Score TO office;']
LATE = 'REVOKE INSERT ON Score FROM judge1;'
TRIES = [('judge1', 'INSERT INTO Score VALUES (12, 1, 6);'), ('judge1', 'UPDATE Score SET points = 9 WHERE cake_no = 12;'), ('office', 'UPDATE Score SET points = 9 WHERE cake_no = 12;'),
         ('office', 'ALTER TABLE Score ADD remark VARCHAR(40);')]
laptop = small('CREATE TABLE Score (cake_no INTEGER, judge_no INTEGER, points INTEGER, PRIMARY KEY (cake_no, judge_no))')
for sql in RIGHTS + [LATE]:
    laptop.do(sql)
for _, sql in TRIES:
    laptop.do(sql)          # each of them is good SQL: whether a login may do it is another question

# ---- question 6: a table without room for a grade
DRINKS = 48
GRADE = ["UPDATE Drink SET grade = 'C' WHERE drink_no = 17;", 'ALTER TABLE Drink ADD grade CHAR(1);']
laptop = small('CREATE TABLE Drink (drink_no INTEGER PRIMARY KEY, name VARCHAR(30), sugar FLOAT)', [f"INSERT INTO Drink VALUES ({n}, 'drink {n}', {n / 5})" for n in range(1, DRINKS + 1)])
assert laptop.count() == (1, 3, DRINKS)

# ---- question 7: two ways to empty a table whose numbers are given by the database
LAST = 412
EMPTY = ['DELETE FROM Xray;', 'TRUNCATE TABLE Xray;']
for sql in EMPTY:
    laptop = small('CREATE TABLE Xray (xray_no INTEGER PRIMARY KEY AUTOINCREMENT, animal VARCHAR(20))', ["INSERT INTO Xray (animal) VALUES ('a cat')"] * LAST)
    assert laptop.rows('Xray') == LAST
    laptop.do(sql)

# ---- question 8: a thrift shop
shop = json.loads((here / 'thrift.json').read_text(encoding='utf-8'))
ITEM = shop['cols']['Item']
STATEMENTS = ['SELECT kind, size FROM Item;', 'ALTER TABLE Item ADD colour VARCHAR(10);', 'CREATE TABLE Shelf (shelf_no INTEGER);', 'UPDATE Item SET price = 3;']
WRONG = 'DROP TABLE Item;'
laptop = small(shop['create'][0])
for sql in STATEMENTS + [WRONG]:
    laptop.do(sql)
assert [r for r in shop['print']['Item'] if r[0] == 208][0][1] == 'coat'

# ---- a door: one login for nine people, and the rights to choose from
VISIT = ('visit_no', 'pet', 'day', 'done')
CHOICE = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'DROP']
READ = "SELECT title FROM Card WHERE series = 'Food';"
assert all(first_word(w) in sum(LANGUAGES.values(), ()) for w in CHOICE) and pc.run(READ.rstrip(';'))

want = dict(name='Want', sub=f"{len(pc.rows('Want'))} rows", cols=['_collector_id*', '_card_no*'], rows=[list(r.values()) for r in pc.rows('Want')], size=8, row=4.5)
out = dict(
    book=dict(zip(('tables', 'columns', 'rows'), book)), example=example, turn=TURN, four=four, wishes=[list(w) for w in WISHES], trace=TRACE, want=want,
    moments=MOMENTS, asked=ASKED, trial=TRIAL, score=list(SCORE), rights=RIGHTS, late=LATE, tries=[list(t) for t in TRIES], drinks=DRINKS, grade=GRADE,
    last=LAST, empty=EMPTY, item=ITEM, statements=STATEMENTS, wrong=WRONG, visit=list(VISIT), choice=CHOICE, read=READ)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.1: the book at noon has {book[0]} tables, {book[1]} columns and {book[2]} rows; six slips, and every statement on the pages has run; wrote {out_file.name}')
