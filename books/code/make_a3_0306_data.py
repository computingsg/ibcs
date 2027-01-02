# Takes what unit A3.3.6 prints from the book of the swaps (half_a_swap.py, on top of cards.json), checks it, and writes it to
# books/typeset/gen/a3-0306.json.
#
#   python3 books/code/make_a3_0306_data.py
#
# Only what is printed on the pages goes into that file: the listings, the table of the worked example, the steps of two
# helpers, the log, and the cases of the questions. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import half_a_swap as h
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0306.json'
B, C, R = h.BEGIN, h.COMMIT, h.ROLLBACK
title = {c['card_no']: c['title'] for c in pc.rows('Card')}
copy = {c['copy_id']: c for c in pc.rows('Copy')}
person = {c['collector_id']: c for c in pc.rows('Collector')}

# ---- the swap of the worked example: a gecko of the Uncle of Blk 21 for the dragon playground of Auntie
GECKO, PLAYGROUND = 102, 105
assert title[copy[GECKO]['card_no']] == 'House gecko' and title[copy[PLAYGROUND]['card_no']] == 'Dragon playground'
assert (person[1]['called'], person[1]['block'], person[2]['called']) == ('Uncle', '21', 'Auntie') and (h.OWNER[GECKO], h.OWNER[PLAYGROUND]) == (1, 2)
# one of their wishes is the card that the other one has
assert {'collector_id': 1, 'card_no': copy[PLAYGROUND]['card_no']} in pc.rows('Want') and {'collector_id': 2, 'card_no': copy[GECKO]['card_no']} in pc.rows('Want')
first, second = h.swap(GECKO, PLAYGROUND)
whole = [B, first, second, C]
both = (GECKO, PLAYGROUND)
# the power goes after the first change, in three ways of typing the same swap
ways = [('two lines on their own, the gecko first', [first, second], 1, 'Auntie has both'),
        ('two lines on their own, the playground first', [second, first], 1, 'the Uncle has both'),
        ('the same two lines as one transaction', whole, 2, 'as before the swap')]
cuts = [dict(how=how, owners=list(h.dark(lines, n, both)), so=so) for how, lines, n, so in ways]
assert [c['owners'] for c in cuts] == [[2, 2], [1, 1], [1, 2]] and h.dark(whole, 0, both) == (1, 2)
assert h.dark(whole, 4, both) == (2, 1)         # after COMMIT the swap counts

ACID = [('Atomicity', 'all or nothing', 'both cards change hands, or none'),
        ('Consistency', 'every rule of the tables holds afterwards', 'every owner in Copy has a row in Collector'),
        ('Isolation', 'nobody sees it half done', 'Kakak asks in the middle, and sees the cards as before'),
        ('Durability', 'what is committed stays', 'a second after COMMIT the battery may be empty')]

# ---- question 1: the same swap, typed by three helpers. g: the gecko goes to Auntie, p: the playground goes to the Uncle
THREE = {'A': 'BgCp', 'B': 'BpgC', 'C': 'gBpC'}
typed = {'B': B, 'C': C, 'g': first, 'p': second}
for letters in THREE.values():
    assert sorted(letters) == sorted('BgpC') and h.dark([typed[x] for x in letters], 4, both) == (2, 1)     # without a power cut each of them is right

# ---- question 2: a second pair of cards, and a place to go back to
CHAPTEH = 104
assert title[copy[CHAPTEH]['card_no']] == 'Chapteh' and h.OWNER[CHAPTEH] == 1
place = [B, first, second, 'SAVEPOINT first_pair;', h.change(CHAPTEH, 2), 'ROLLBACK TO first_pair;', C]
h.dark(place, len(place), both)

# ---- question 3: three swaps of one evening. At the second one Ah Boy has changed his mind
assert person[h.OWNER[112]]['called'] == 'Ah Boy'
evening = [B, first, second, C, B, *h.swap(112, 114), R, B, *h.swap(104, 110), C]
assert len(evening) == 12

# ---- question 4: a helper looks (L) if the gecko is free, and if it is, writes (W) who gets it
NEW = 103
assert title[copy[NEW]['card_no']] == 'House gecko' and copy[NEW]['state'] == 'new' and person[h.OWNER[NEW]] == {'collector_id': 3, 'called': 'Uncle', 'block': '23'}
orders = h.merged(['AL', 'AW'], ['BL', 'BW'])
assert orders[0] == ['AL', 'AW', 'BL', 'BW']

# ---- question 5: two ways to ask the Uncle first. 1: this step is done while the row is locked
WAYS = [[('BEGIN', 0), ('look, and lock the row', 1), ('ask the Uncle: 3 minutes', 1), ('write', 1), ('COMMIT', 1)],
        [('look, without a lock', 0), ('ask the Uncle: 3 minutes', 0), ('BEGIN', 0), ('look again, and lock the row', 1), ('write', 1), ('COMMIT', 1)]]

# ---- question 6: the log of two swaps that are under way at the same time
LOG = [('T1', 'BEGIN'), ('T1', 102, 1, 2), ('T2', 'BEGIN'), ('T2', 112, 5, 4), ('T1', 105, 2, 1), ('T1', 'COMMIT'), ('T2', 114, 4, 5)]
h.from_log(LOG)             # it stops if an old owner in the log is not the owner in the book
log = [[i + 1, line[0], line[1] if len(line) == 2 else f'copy {line[1]}', *(('', '') if len(line) == 2 else line[2:])] for i, line in enumerate(LOG)]

# ---- question 7: camp beds on the move between two stores. The count reads one store after the other
north, south, moved, said = 80, 20, 30, [100, 130, 70]
assert {n + s for n in (north, north - moved) for s in (south, south + moved)} == set(said)

# ---- question 9: the jobs of a shop, and how many statements each of them needs
JOBS = [('All 3,000 prices go up by 5 per cent.', 'one UPDATE'), ('Somebody buys an album.', 'one UPDATE, and one INSERT into the orders'),
        ('A customer corrects the name of a street.', 'one UPDATE'), ('In the top ten, two albums change places.', 'two UPDATEs')]

# ---- question 10: five reports from a music school that hires out practice rooms
REPORTS = ['“I had just paid when your server stopped. The money is gone, and I have no booking.”', '“My screen said: booked. After the power cut my booking was gone.”',
           '“Two of us asked for room 7 in the same second. It was free, and now we both have it.”', '“There is a booking in your list that ends before it begins.”',
           '“While you moved me from room 2 to room 5, you printed the list. I am in both.”']

# ---- question 11: the vote for a student council. The rows are in election.json
vote = json.loads((here / 'election.json').read_text())
votes = dict(vote['print']['Candidate'])[3]
assert [212, 0] in vote['print']['Voter']

out = dict(
    swap=dict(lines=whole, cards=[dict(copy=c, card=copy[c]['card_no'], state=copy[c]['state'], owner=h.OWNER[c]) for c in both]),
    cuts=cuts, acid=[list(a) for a in ACID],
    three=[dict(by=k, lines=list(v)) for k, v in THREE.items()],
    place=place, evening=evening,
    first_order=orders[0], orders=len(orders), ways=[[list(s) for s in w] for w in WAYS],
    log=dict(name='Log', cols=['line', dict(id='transaction', align='left'), dict(id='what', align='left'), dict(id='old', align='right'), dict(id='new', align='right')], rows=log, keys=False, size=8),
    beds=dict(north=north, south=south, moved=moved, said=said), jobs=[list(j) for j in JOBS], reports=REPORTS,
    vote=dict(tables=[['Voter', '_voter_id', 'has_voted'], ['Candidate', '_candidate_id', 'votes']], votes=votes))
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.3.6: a swap of {len(whole)} lines with the plug pulled in {len(cuts)} ways, {len(evening)} lines of one evening, a log of {len(log)} lines; wrote {out_file.name}')
