# Takes what unit A3.2.7 prints from the rows of the cards (cards.json, read by picture_cards.py) and from the count of the
# rows that one reading looks at (copied_title.py), checks it, and writes it to books/typeset/gen/a3-0207.json.
#
#   python3 books/code/make_a3_0207_data.py
#
# Only what is printed on the pages goes into that file: the board, the counts of the worked example and the cases of the
# questions. Answers to the questions are not made here. They are checked by a separate file that is kept out of this repository.
import json, pathlib
import copied_title as ct
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0207.json'

# ---- the worked example: one reading of the board, and an evening of readings
HOURS, EVERY = 3, 2
lines, looked = ct.board()
with_title, looked_less = ct.board(copied=('title',))
assert lines == with_title and len(lines) == len(pc.rows('Copy'))
times = ct.readings(HOURS, EVERY)
TABLES = ('Copy', 'Card', 'Collector')


def count(name, n):
    one = sum(n.values())
    return dict(name=name, rows=[n[t] for t in TABLES], one=one, evening=one * times)


plans = [count('tables in 3NF', looked), count('the title in Copy too', looked_less)]
saved = plans[0]['evening'] - plans[1]['evening']
assert saved == (plans[0]['one'] - plans[1]['one']) * times

# ---- what it costs: the title of one card is corrected
CARD = '007'
title = pc.find('Card', card_no=CARD)[0]['title']
cost = dict(card=CARD, title=title, copies=len(pc.find('Copy', card_no=CARD)), before=ct.rows_to_write('Card', CARD), after=ct.rows_to_write('Card', CARD, copied=('title',)))
assert cost['after'] - cost['before'] == cost['copies']
TURN = '034'                                                  # "Your turn": a card with one copy
assert len(pc.find('Copy', card_no=TURN)) == 1

# ---- question 2: somebody moves house
MOVES = dict(called='Auntie', to='26')
who = pc.find('Collector', called=MOVES['called'])
assert len(who) == 1 and who[0]['block'] != MOVES['to']
MOVES['copies'] = len(pc.find('Copy', owner=who[0]['collector_id']))

# ---- question 4: a title is corrected, and a new copy comes in
TRACE = dict(old=title, new='Wall gecko', copy=115)
assert TRACE['copy'] == max(r['copy_id'] for r in pc.rows('Copy')) + 1

# ---- question 6: four pairs of places, and what happens in the first one
PLACES = [('the address of each patient of a clinic', 'A patient moves house.', 'the list of all letters that went out, each with its address'),
          ('the members of a singing circle, a row for each', 'Somebody joins.', 'the number of members, beside the name of the circle'),
          ('the title of each film of a cinema', 'A slip in one title is corrected.', 'the page with the times, with the title beside each show'),
          ('the class of each pupil of a school', 'A new school year begins.', 'the times of the last sports day, each with the class of the runner')]

# ---- question 7: how often read, how often changed. The numbers are made up
PAYS = [dict(what='the name of the last stop, copied beside each train of a big station', read='40,000 times a day', saves='12', changed='once a year', writes='300'),
        dict(what='the price of the day, copied into the lists of 600 customers of a fish market', read='200 times a day', saves='1', changed='50 times a day', writes='600')]

# ---- question 8: a league in which every team plays every other team twice
TEAMS = 12
games = [(h, g) for h in range(TEAMS) for g in range(TEAMS) if h != g]
league = dict(teams=TEAMS, games=len(games), opened=9000)
assert all(sum(t in pair for pair in games) == 2 * (TEAMS - 1) for t in range(TEAMS))

out = dict(board=[list(x) for x in lines], hours=HOURS, every=EVERY, seconds=HOURS * 3600, times=times, plans=plans, saved=saved, each=plans[0]['one'] - plans[1]['one'],
           cost=cost, turn=TURN, moves=MOVES, trace=TRACE, slow=10, places=[list(p) for p in PLACES], pays=PAYS, league=league)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.2.7: a board of {len(lines)} lines is read {times} times, {plans[0]["one"]} rows each time in 3NF and {plans[1]["one"]} with the title copied; wrote {out_file.name}')
