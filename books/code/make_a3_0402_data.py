# Takes what unit A3.4.2 prints from the lists of three estates (three_estates.py), checks it, and writes it to
# books/typeset/gen/a3-0402.json.
#
#   python3 books/code/make_a3_0402_data.py
#
# Only what is printed on the pages goes into that file: the habits of the estates, the lines of the worked example, the
# lines and tables of the questions. Answers to the questions are not made here. They are checked by a separate file that
# is kept out of this repository.
import json, pathlib
import picture_cards as pc
import three_estates as te

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0402.json'

# ---- how each estate writes
habits = [[e, h['writes'], h['states']['new'], h['states']['good'], h['states']['worn']] for e, h in te.ESTATES.items()]

# ---- the worked example: two lines that go in, and two that stay out
line = {(e, n): (e, n, *rest) for e, n, *rest in te.LINES}
assert te.LINES.count(line['B', 208]) == 2 and all(te.LINES.count(x) == 1 for k, x in line.items() if k != ('B', 208))
in_store = {k: list(te.in_one_form(line[k])) for k in (('A', 501), ('B', 207))}
assert in_store == {('A', 501): ['007', '2030-03-02', 'good', 'A'], ('B', 207): ['007', '2030-03-09', 'good', 'B']}
assert all(te.weekday(r[1]) == 'Saturday' for r in in_store.values())
try:
    te.in_one_form(line['A', 504])
    raise SystemExit('31 February came in')
except ValueError:
    assert not te.there_is(2030, 2, 31)
shown = lambda k: [k[0], str(k[1]), *line[k][2:]]
worked = [dict(line=shown(k), store=in_store.get(k)) for k in (('A', 501), ('B', 207), ('A', 504), ('B', 208))]
turn = shown(('C', 30))
# what these four lines bring into the store, as a table
store = dict(name='Store', sub='two new rows', cols=['card_no', 'day', 'state', 'estate'], rows=list(in_store.values()), new=['r1', 'r2'], more='and all the others, for years', keys=False, size=8, w=56)

# ---- question 1: the lines that are left. Page 1 has the other four, and the one of "Your turn"
five = [shown(k) for k in (('A', 502), ('A', 503), ('B', 208), ('C', 31), ('C', 32))]
assert sorted(map(tuple, five + [turn] + [w['line'] for w in worked])) == sorted((e, str(n), *rest) for e, n, *rest in te.LINES)

# ---- question 2: the rules of a program, as the gecko has written them
RULES = ['A writes day/month/year, B day/month/year, C year-month-day.', 'a and 3 are new, b and 2 are good, c and 1 are worn.', 'A day that does not exist: the line stays out.']
b_lines = [shown(k) for k in (('B', 207), ('B', 208))]

# ---- question 3: a fourth estate, and the numbers of the two cards that it names by their titles
number = {c['title']: c['card_no'] for c in pc.rows('Card')}
assert {l[2].zfill(3) for l in te.LINES if l[2]} <= set(number.values())
fourth = [['D', '1', 'House gecko', 'Sat 9 Mar', 3], ['D', '2', 'Ice ball', 'Sat 10 Mar', 2]]
titles = {r[2]: number[r[2]] for r in fourth}
assert te.weekday('2030-03-09') == 'Saturday'

# ---- question 4: somebody moves house in the middle of the month. The daily book has the new block
MOVED_ON, BEFORE, AFTER = '2030-03-17', '21', '27'
kakak = pc.find('Collector', called='Kakak')[0]
assert kakak['block'] == BEFORE and te.weekday(MOVED_ON) == 'Sunday'
TOOK = [('2030-03-02', '007'), ('2030-03-09', '012'), ('2030-03-23', '003')]
assert all(te.weekday(d) == 'Saturday' and n in number.values() for d, n in TOOK)
taken = dict(name='Taken', sub='in the store', cols=['day', 'card_no', dict(id='taken_by', align='left'), 'block'], keys=False, size=8, row=4.3,
             rows=[[d, n, kakak['collector_id'], BEFORE if d < MOVED_ON else AFTER] for d, n in TOOK])

# ---- questions 5 and 6: a firm with storage houses
ASKED = ['Is room 112 free now?', 'In which month do most people give up their rooms, over the years?', 'Do rooms upstairs stand empty for longer, in all 14 cities?', 'Has the person at the desk paid for March?']
KEEP = ['the size of the room', 'the code of its door', 'the telephone number', 'the days of moving in and out', 'the colleague at the desk', 'the floor and the city']

# ---- question 7: what the warehouse says about the rooms, and the rooms of the last year
FEET = 10.8
report, rooms = [[2028, 6], [2029, 6], [2030, 35]], [4, 6, 8, 43, 65, 84]
assert sum(rooms) == report[-1][1] * len(rooms)
assert round(0.3048 ** -2, 1) == FEET                     # one foot is 0.3048 m

# ---- the door with the account book: a row that is wrong, and room for another one
count = dict(name='Count', cols=['day', 'block', 'cards', 'came_in_on'], rows=[['2030-03-09', '21', 3, '2030-03-31'], ['', '', '', '']], ask=['r2'], keys=False, size=8)

out = dict(habits=habits, worked=worked, store=store, turn=turn, five=five, rules=RULES, b_lines=b_lines, fourth=fourth, titles=titles, taken=taken, mover=kakak['collector_id'],
           asked=ASKED, keep=KEEP, feet=FEET, report=report, rooms=rooms, count=count)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
saturdays, either = te.two_ways(2030)
assert (len(saturdays), len(either)) == (52, 19)          # the key plan says so
print(f'unit A3.4.2: {len(te.LINES)} lines of three estates, {len(worked)} of them worked out on page 1 and {len(five)} left to the learner; a fourth estate, a move, {len(rooms)} rooms; wrote {out_file.name}')
