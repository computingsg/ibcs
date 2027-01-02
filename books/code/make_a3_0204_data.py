# Takes what unit A3.2.4 prints from the rows of the cards and from the plans in rows_that_knock.py, checks it, and writes
# it to books/typeset/gen/a3-0204.json.
#
#   python3 books/code/make_a3_0204_data.py
#
# Only what is printed on the pages goes into that file: the plans of the tables, the rows that knock at them, and the cases
# of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out of
# this repository.
import json, pathlib
import picture_cards as pc
import rows_that_knock as rk

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0204.json'

# ---- worked example 1: which columns can be the key of Collector, today and with one more person
people = pc.rows('Collector')
ONE_MORE = dict(collector_id=7, called='Uncle', block='21')
called, block = ([p[c] for p in people] for c in ('called', 'block'))
assert called.count('Uncle') == 2 and all(block.count(b) == 2 for b in block)                    # two Uncles, and two people in each block
assert [rk.apart(people, g) for g in (('called',), ('block',), ('called', 'block'), ('collector_id',))] == [False, False, True, True]
assert [rk.apart(people + [ONE_MORE], g) for g in (('called', 'block'), ('collector_id',))] == [False, True]
CANDIDATES = [['`called`', 'no: two are called Uncle', 'no'],
              ['`block`', 'no: two people in each block', 'no'],
              ['`called` with `block`', 'yes: six different pairs', 'not for long: one more Uncle in Blk 21 is enough'],
              ['`collector_id`', 'yes', 'yes: every new person gets the next free number']]

# ---- worked example 2: the first Saturday, one row for each copy that moved. The plan runs as it is printed
assert rk.knock(rk.book(rk.MOVED), 'Moved', rk.FIRST_SATURDAY) == [None] * 6
both = [r for r in rk.FIRST_SATURDAY if pc.find('Copy', copy_id=r[1])[0]['card_no'] == '007' and {r[2], r[3]} == {p['collector_id'] for p in people if p['called'] == 'Uncle'}]
assert len(both) == 1 and {c['owner'] for c in pc.find('Copy', card_no='007')} >= {1, 3}         # Uncle gives House gecko to Uncle, and both have one now

# ---- question 1: eight rows that knock at Offer, and question 2: three of them once more
copies, ids = [c['copy_id'] for c in pc.rows('Copy')], [p['collector_id'] for p in people]
assert copies == list(range(101, 115)) and ids == list(range(1, 7))
OFFERS = [['A', 101, 2, 10], ['B', 101, 4, 10], ['C', 101, 2, 30], ['D', 114, 5, None], ['E', 114, 5, 15], ['F', 115, 6, 10], ['G', 103, 9, 10], ['H', 103, 6, 0]]
said = rk.knock(rk.book(rk.OFFER), 'Offer', [r[1:] for r in OFFERS])
inside = []
for (_, *row), no in zip(OFFERS, said):                                                          # one line, and never two at once, turns a row down
    assert len(rk.guards(rk.OFFER, tuple(row), inside)) == (0 if no is None else 1)
    if no is None:
        inside.append(tuple(row))

# ---- question 3: the fourth copy of a card, numbered in three ways
gecko = [c['copy_id'] for c in pc.find('Copy', card_no='007')]
assert gecko.index(112) == 3 and pc.find('Collector', collector_id=pc.find('Copy', copy_id=112)[0]['owner'])[0]['called'] == 'Ah Boy'
moved = sum(r[1] in gecko for r in rk.FIRST_SATURDAY)
assert not pc.find('Card', card_no='050')

# ---- question 5: what the organizer would like as well
RULES = ['NOT NULL', 'CHECK', 'UNIQUE', 'FOREIGN KEY', 'no rule can']
WISHES = ['“No offer stands for more than 60 minutes.”', '“Every offer has to name its Saturday.”', '“That Saturday has to stand in the table Saturdays.”',
          '“Offers get a number, and no number comes twice.”', '“Somebody means Auntie and types 4, which is Kakak. Turn the row down.”']
assert pc.find('Collector', collector_id=4)[0]['called'] == 'Kakak'

# ---- question 6: a table whose plan nobody shows. One group of columns, and only one, explains all five answers
DUTY = [[1, 1, 'you', True], [1, 2, 'the other', True], [2, 1, 'you', True], [1, 1, 'the other', False], [2, 2, 'you', True]]


def answers(key):
    seen, out = set(), []
    for row in DUTY:
        k = tuple(row[i] for i in key)
        out.append(k not in seen)
        seen.add(k)
    return out


assert sum(answers(g) == [r[3] for r in DUTY] for g in rk.groups(range(3))) == 1

# ---- question 7: numbers that people live with, and what one row of a table stands for
NUMBERS = [['the postal code', 'block of flats in Singapore'], ['a cloakroom ticket, 1 to 300', 'coat handed in this year'], ['the number plate', 'car that was ever on the road'],
           ['the bar code', 'single tin on the shelf'], ['a square’s name, such as e4', 'square of a chess board']]

# ---- questions 8 to 11
LAB = dict(name='Chemical', cols=['_name', 'hazard'])
WALK = dict(km=30, posts=10, walker=812, post=3)
TAGS = dict(a_day=60000, digits=6)
CHILD = dict(name='Child', cols=['_child_no', 'called', 'born_on', 'parent_phone'])
WEIGHING = dict(name='Weighing', keys=False, cols=['child_no', 'day', 'grams'], rows=[[1207, '2027-01-04', 4150], [1207, '2027-01-11', 4390], [1270, '2027-01-04', 5020]])

out = dict(
    collector=dict(name='Collector', cols=['_collector_id', 'called', 'block'], rows=[list(p.values()) for p in people]), candidates=CANDIDATES,
    moved_plan=rk.MOVED, twice=list(rk.FIRST_SATURDAY[-1]),
    moved=dict(name='Moved', cols=['_swap*', '_copy_id*', 'giver*', 'taker*'], rows=[list(r) for r in rk.FIRST_SATURDAY], letters=[str(i + 1) for i in range(6)]),
    offer_plan=rk.OFFER, offers=OFFERS, copies=[copies[0], copies[-1]], people=[ids[0], ids[-1]],
    gecko=dict(copy=112, nth=4, moved=moved), rules=RULES, wishes=WISHES, duty=DUTY, numbers=NUMBERS,
    lab=LAB, walk=WALK, tags=TAGS, child=CHILD, weighing=WEIGHING)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.2.4: the plans of Moved and Offer run as they are printed, {len(OFFERS)} rows knock, and one key explains the five answers of Duty; wrote {out_file.name}')
