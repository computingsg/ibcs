# Runs the printed listings of flat B4.1.2 (evaluating linked lists) and writes what its pages print.
#
#   python3 books/code/make_b4_0102_data.py            runs Python and Java
#   python3 books/code/make_b4_0102_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b4-0102.json: the lines that take somebody out of a queue, as an array of numbered chairs
# and as a linked list, in both languages; the worked example with its pictures and its three counts; the two lines
# that the gecko has been at; and what the questions show: the events, the tables, the boxes and the printed arrows.
# The listings are kept in barber_queue.py and BarberQueue.java and are cut out of them here, so no page retypes them.
# Both languages run on every queue of 2 to 12 people and every place from 2 on, and must give the same lines.
# Answers to the questions are not written to that file, and this file does not state them. An arrow that the learner
# draws is left out of a picture, or stands in it without its two ends. The answers are worked out and checked by a
# separate file that is kept out of this repository.
import json
import pathlib
import sys
import textwrap

from barber_queue import Person, queue, walk
from run_java import run_java

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b4-0102.json'
JAVA = '--no-java' not in sys.argv
NOBODY = 'nobody'


def cut(name, comment, what):
    """The printed lines of a program: what stands between '# printed: what' and the next '# end'."""
    rows = (here / name).read_text().split('\n')
    start = rows.index(next(r for r in rows if r.strip() == f'{comment} printed: {what}'))
    end = next(i for i in range(start, len(rows)) if rows[i].strip() == f'{comment} end')
    return textwrap.dedent('\n'.join(rows[start + 1:end])).split('\n')


def line_with(lines, mark):
    """The number of the one line of a listing that holds a mark, counted from 1."""
    found = [i + 1 for i, row in enumerate(lines) if mark in row]
    assert len(found) == 1, (mark, found)
    return found[0]


def counted(lines, at, statement):
    """The same lines, with a counter behind line `at`, in the same column."""
    row = lines[at - 1]
    return lines[:at] + [row[:len(row) - len(row.lstrip())] + statement] + lines[at:]


LISTINGS = {what: {'py': cut('barber_queue.py', '#', what), 'jv': cut('BarberQueue.java', '//', what)} for what in ('chairs', 'after me', 'gecko')}
chairs, after = LISTINGS['chairs'], LISTINGS['after me']
# the lines that do the work, and the fact that each of them shows: 1 the change, 2 finding the place, 3 moving up
MOVE = {code: line_with(chairs[code], 'chairs[i - 1] = chairs[i]') for code in ('py', 'jv')}
ASK = {code: line_with(after[code], 'here = here.next') for code in ('py', 'jv')}
CHANGE = {code: line_with(after[code], 'before.next = here.next') for code in ('py', 'jv')}
assert MOVE['py'] == MOVE['jv'] == 2 and ASK['py'] == ASK['jv'] == 5, 'the page names line 2 of the chairs and line 5 of "after me"'

# ---------- both languages on every queue of 2 to 12 people and every place from 2 on ----------
MOST = 12
NAMES = [f'p{i}' for i in range(1, MOST + 1)]


def in_python(names, k):
    """The one at place k leaves, in both ways. Gives the people on the chairs, those on a walk, and the two counts."""
    n = len(names)
    room = {'chairs': list(names), 'n': n, 'k': k, 'count': 0}
    exec('\n'.join(counted(chairs['py'], MOVE['py'], 'count = count + 1')), room)
    line = {'first': queue(names), 'k': k, 'count': 0}
    exec('\n'.join(counted(after['py'], ASK['py'], 'count = count + 1')), line)
    return room['chairs'][:room['n']], walk(line['first']), room['count'], line['count']


lines = []
for n in range(2, MOST + 1):
    for k in range(2, n + 1):
        names = NAMES[:n]
        row, met, moved, asked = in_python(names, k)
        left = [name for name in names if name != names[k - 1]]
        assert row == met == left, (n, k, row, met)
        assert moved == sum(names.index(name) != row.index(name) for name in row), 'line 2 of the chairs runs once for each person who moves'
        assert asked == names.index(names[k - 1]), 'line 5 of "after me" runs once for each person who stands before the one who leaves'
        lines.append(f"{n} {k}: {' '.join(row)} | {' '.join(met)} | {moved} {asked}")
if JAVA:
    PERSON = 'class Person {\n    String who;\n    Person next;\n\n    Person(String who) {\n        this.who = who;\n    }\n}\n\n'
    body = lambda rows: textwrap.indent('\n'.join(rows), '    ')
    methods = [
        'static int count;\nstatic int leaveChairs(String[] chairs, int n, int k) {\n' + body(counted(chairs['jv'], MOVE['jv'], 'count = count + 1;')) + '\n    return n;\n}',
        'static void leaveAfterMe(Person first, int k) {\n' + body(counted(after['jv'], ASK['jv'], 'count = count + 1;')) + '\n}']
    main = f'''
    for (int size = 2; size <= {MOST}; size++) {{
        for (int place = 2; place <= size; place++) {{
            String[] chairs = new String[size];
            Person[] people = new Person[size];
            for (int i = 0; i < size; i++) {{
                chairs[i] = "p" + (i + 1);
                people[i] = new Person(chairs[i]);
                if (i > 0) {{ people[i - 1].next = people[i]; }}
            }}
            count = 0;
            int left = leaveChairs(chairs, size, place);
            int moved = count;
            count = 0;
            leaveAfterMe(people[0], place);
            String row = "";
            for (int i = 0; i < left; i++) {{ row = row + chairs[i] + " "; }}
            String met = "";
            for (Person p = people[0]; p != null; p = p.next) {{ met = met + p.who + " "; }}
            System.out.println(size + " " + place + ": " + row + "| " + met + "| " + moved + " " + count);
        }}
    }}'''
    in_java = run_java(methods, main, imports=PERSON)
    assert in_java == lines, 'Python and Java give the same lines'

# ---------- the worked example: one queue, two ways, and the one at place 3 goes home ----------
FIVE = ['bag', 'cap', 'ball', 'fan', 'flute']
PLACE = 3
row, met, moved, asked = in_python(FIVE, PLACE)
GONE = FIVE[PLACE - 1]


def memories(names):
    """Whom each one remembers in way 2: the barber the first, each person the next, and the last one nobody."""
    return dict(zip(['barber'] + list(names), list(names) + [NOBODY]))


changed = [who for who in memories(row) if memories(row)[who] != memories(FIVE)[who]]
COUNTS = {'moved': [moved, 0], 'asked': [0, asked], 'changed': [0, len(changed)]}
assert (GONE, row) == ('ball', ['bag', 'cap', 'fan', 'flute']) and COUNTS == {'moved': [2, 0], 'asked': [0, 2], 'changed': [0, 1]}
assert changed == ['cap'] and memories(row)['cap'] == 'fan', 'the cap now remembers the fan, as the page says'


def picture(size, boxes, arrows, w=15, h=7):
    """A picture for typeset/lists.typ. A box is (its words, x, y, kind), and its words are its name."""
    kinds = {'s': 'start', 'n': 'node', 'e': 'end'}
    names = [b[0] for b in boxes]
    assert all(0 <= x and x + w <= size[0] and 0 <= y and y + h <= size[1] for _, x, y, _ in boxes), 'every box lies inside its picture'
    for i, a in enumerate(boxes):
        assert not any(abs(a[1] - b[1]) < w and abs(a[2] - b[2]) < h for b in boxes[i + 1:]), 'no two boxes lie on each other'
    made = []
    for arrow in arrows:
        start, end, more = arrow[0], arrow[1], (arrow[2] if len(arrow) > 2 else {})
        assert start in names and (end in names or more.get('blank'))
        kind = next(b[3] for b in boxes if b[0] == start)
        made.append({'from': start, 'to': end, 'ref': 'head' if kind == 's' else 'next', **more})
    return {'size': list(size), 'boxes': [{'id': n, 'holds': n, 'x': x, 'y': y, 'w': w, 'h': h, 'kind': kinds[k]} for n, x, y, k in boxes], 'arrows': made}


SPOTS = [('barber', 0, 9, 's'), ('bag', 22, 0, 'n'), ('cap', 69, 2, 'n'), ('ball', 41, 10.5, 'n'), ('fan', 13, 20.5, 'n'), ('flute', 46, 20.5, 'n'), (NOBODY, 69, 20.5, 'e')]
arrows = lambda names: [(a, b) for a, b in memories(names).items()]
before = picture((84, 28), SPOTS, arrows(FIVE))
after_pic = picture((84, 28), [s for s in SPOTS if s[0] != GONE], [(a, b, {'strong': True}) if a in changed else (a, b) for a, b in arrows(row)])

# ---------- questions 1 and 2: four events, in both ways ----------
START = ['bag', 'cap', 'ball', 'fan']
HEADS = ['barber', 'bag', 'cap', 'ball', 'fan', 'flute', 'stick']
EVENTS = [
    {'say': 'The bag leaves for his haircut.', 'who': 'bag', 'does': 'leaves'},
    {'say': 'The flute joins at the end.', 'who': 'flute', 'does': 'joins', 'at': 'end'},
    {'say': 'The ball goes home.', 'who': 'ball', 'does': 'leaves'},
    {'say': 'The stick joins at place 2.', 'who': 'stick', 'does': 'joins', 'at': 2},
]
OUT = 'x'                                     # the page writes x for somebody who is not in the queue
GIVEN = [memories(START).get(who, OUT) for who in HEADS]
assert GIVEN == ['bag', 'cap', 'ball', 'fan', NOBODY, OUT, OUT]

# ---------- question 3: two lines for a guest, after the gecko's visit ----------
gecko = LISTINGS['gecko']
assert len(gecko['py']) == 2 and gecko['jv'] == [line + ';' for line in gecko['py']], 'the page prints the Python and says: in Java, each with a semicolon'
ROW3, BEFORE, GUEST = ['bag', 'cap', 'fan', 'flute'], 'cap', 'stick'
first = queue(ROW3)
room = {'before': next(p for p in (first, first.next, first.next.next) if p.who == BEFORE), 'guest': Person(GUEST)}
exec('\n'.join(gecko['py']), room)
assert walk(first) != ['bag', 'cap', 'stick', 'fan', 'flute'], 'the gecko has been at the two lines'
q3_pic = picture((86, 30), [('barber', 0, 1, 's'), ('bag', 22, 1, 'n'), ('cap', 44, 9, 'n'), ('stick', 16, 20, 'n'), ('fan', 70, 0, 'n'), ('flute', 70, 11.5, 'n'), (NOBODY, 70, 23, 'e')],
                 [('barber', 'bag'), ('bag', 'cap'), ('fan', 'flute'), ('flute', NOBODY), ('cap', None, {'blank': True}), ('stick', None, {'blank': True})])

# ---------- question 8: the table of a memory card ----------
CARD = {2: 7, 3: 9, 4: 'end', 5: 3, 6: 'end', 7: 4, 8: 'free', 9: 11, 10: 'free', 11: 6}
PHOTO = 5
seen, block = [], PHOTO
while block != 'end':                         # the photo ends, and it never comes back to a block
    assert block not in seen and CARD[block] != 'free'
    seen.append(block)
    block = CARD[block]
assert list(CARD) == list(range(2, 12)) and [b for b in CARD if CARD[b] == PHOTO] == [], 'no entry leads to the first block of the photo'

# ---------- question 11: a list on paper, and a bicycle that is not yet in it ----------
LIST, NEW = ['B47', 'B12', 'B30'], 'B88'
q11_pic = picture((130, 27), [('head', 0, 2, 's'), ('B47', 28, 2, 'n'), (NEW, 68, 10.5, 'n'), ('B12', 112, 2, 'n'), ('B30', 112, 19.5, 'n'), ('end', 36, 19.5, 'e')],
                  list(zip(['head'] + LIST, LIST + ['end'])))

data = {
    'note': 'Made by code/make_b4_0102_data.py, which runs the printed code. Do not edit by hand. Answers are not in this file.',
    'chairs': {**chairs, 'tags': {str(MOVE['py']): 3}, 'move': MOVE['py']},
    'after': {**after, 'tags_py': {str(ASK['py']): 2, str(CHANGE['py']): 1}, 'tags_jv': {str(ASK['jv']): 2, str(CHANGE['jv']): 1}, 'ask': ASK['py']},
    'worked': {'names': FIVE, 'place': PLACE, 'gone': GONE, 'chairs_before': FIVE, 'chairs_after': row + [''], 'before': before, 'after': after_pic, 'counts': COUNTS},
    'turn': {'place': 2, 'who': FIVE[1]},
    'q1': {'heads': HEADS, 'given': GIVEN, 'events': EVENTS, 'out': OUT, 'nobody': NOBODY},
    'q3': {**gecko, 'row': ROW3, 'before': BEFORE, 'guest': GUEST, 'picture': q3_pic},
    'q4': {'people': 10, 'places': [2, 5, 9]},
    'q5': {'people': 10, 'ask': 6, 'leaves': 10},
    'q6': {'bookings': 15, 'find': 15, 'looks': 4, 'place': 8, 'steps': 7},
    'q7': {'items': 1000, 'ref': 8, 'sizes': [4, 400], 'places': 2000},
    'q8': {'entries': [[b, e] for b, e in CARD.items()], 'start': PHOTO, 'fourth': 4, 'long': 801, 'find': 401, 'flag_start': 20},
    'q9': {'many': 5000, 'beats': 50, 'items': 1000, 'index': 900},
    'q11': {'picture': q11_pic, 'list': LIST, 'new': NEW, 'from': 3, 'to': 40, 'room': 50, 'join': 2, 'place': 20},
    'door1': {'numbers': 4000, 'together': 16},
    'door4': {'place': 5},
    'letter': {'places': 10},
}
assert data['door1']['numbers'] % data['door1']['together'] == 0 and data['q6']['bookings'] == 2 ** data['q6']['looks'] - 1
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f"wrote {out_file.name}: the queue of {len(FIVE)} in two ways, {len(lines)} queues run in {'Python and Java' if JAVA else 'Python'}, {len(EVENTS)} events, "
      f"{len(CARD)} blocks of a memory card.")
