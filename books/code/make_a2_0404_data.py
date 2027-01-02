"""Writes typeset/gen/a2-0404.json: what the pages of flat A2.4.4, encryption and digital certificates, print.
The lock made of numbers and the browser come from two_keys.py, the players from club.py. This file checks that the
numbers of the questions are what the questions say, and states no answers.   python3 books/code/make_a2_0404_data.py"""
import json
import pathlib
from datetime import date

import club
import two_keys as k
from two_keys import Certificate, M

books = pathlib.Path(__file__).resolve().parent.parent
NAMES = {m[0]: m[2] for m in club.MEMBERS}
CARD, CRANE, SLIPPER = NAMES['17-45'], NAMES['15-23'], NAMES['12-08']


def day(d):
    return f'{d.day} {d:%B} {d.year}'


# ---------- the worked example: one word, one key or two ----------
WORD, ONE, PUBLIC = 'LIFT', 5, 7
PRIVATE = k.partner(PUBLIC)
plain = k.numbers(WORD)
closed = k.turn(plain, PUBLIC)
assert k.take(k.add(plain, ONE), ONE) == plain and k.turn(closed, PRIVATE) == plain and max(k.add(plain, ONE)) <= 26
worked = {'word': list(WORD), 'plain': plain, 'one': ONE, 'added': k.add(plain, ONE),
          'public': PUBLIC, 'private': PRIVATE, 'product': k.times(plain, PUBLIC), 'closed': closed,
          'back': k.times(closed, PRIVATE), 'again': k.turn(closed, PUBLIC)}
assert k.turn(closed, PRIVATE) == plain and '?' in k.word(worked['again']), 'the public key once more gives no word'
YOURS = 'HI'

# ---------- landing 1: pairs of numbers ----------
Q1 = {'who': CRANE, 'public': 3, 'private': k.partner(3), 'close': 'BUS', 'open': [29, 15, 11]}
Q3 = {'who': SLIPPER, 'public': 11, 'private': k.partner(11), 'closed': k.turn(plain, 11)}
assert k.turn(Q3['closed'], PRIVATE) != plain, 'the note of question 3 does not open with the key of its receiver'
STRIP = [M * i for i in range(1, 21)]
largest = max(k.times(Q1['open'], Q1['private']) + k.times(k.numbers(Q1['close']), 3) + k.times(Q3['closed'], PRIVATE) + worked['back'] + worked['product'])
assert largest < STRIP[-1], 'the strip of multiples reaches far enough'
PLAYERS = len(club.players())

# ---------- landing 2 ----------
BITS, SPEED = 64, 40
q4 = {'closed': closed, 'bits': BITS, 'speed': SPEED, 'rest': BITS - SPEED, 'millions': round(2 ** (BITS - SPEED) / 1e6, 1), 'day': f'{24 * 60 * 60:,}', 'more': 2 * BITS}
q5 = {'cards': 40, 'minutes': 1, 'seconds': 5}
q6 = {'public': 5, 'private': k.partner(5), 'notes': [[7, 20], [8, 12], [9, 8]]}
SAMPLE = (6, k.stamp(6, q6['private']))        # the stamp of another hour, for the rule of the question
assert k.stamp_fits(*SAMPLE, q6['public']) and SAMPLE[0] not in [n[0] for n in q6['notes']]
q6['sample'] = {'hour': SAMPLE[0], 'product': SAMPLE[0] * q6['private'], 'stamp': SAMPLE[1], 'check': SAMPLE[1] * q6['public']}

# ---------- landing 3: certificates ----------
TODAY, TRUSTED = date(2027, 5, 4), k.TRUSTED[0]
FIVE = [('www.lantern.example', Certificate('www.lantern.example', date(2027, 4, 1), date(2027, 7, 9), TRUSTED)),
        ('www.basket.example', Certificate('www.basket.example', date(2026, 10, 12), date(2027, 4, 29), TRUSTED)),
        ('shop.ladder.example', Certificate('www.ladder.example', date(2027, 3, 20), date(2027, 6, 27), TRUSTED)),
        ('www.pepper.example', Certificate('www.pepper.example', date(2027, 4, 20), date(2027, 7, 28), 'www.pepper.example')),
        ('www.button.example', Certificate('www.button.example', date(2027, 4, 2), date(2027, 7, 10), TRUSTED, date(2027, 4, 30)))]
assert all((c.end - c.start).days + 1 <= k.longest_life(c.start) for _, c in FIVE), 'every certificate has a life that is allowed'
assert all(len(k.faults(a, c, TODAY)) <= 1 for a, c in FIVE), 'no certificate has more than one fault'
rows = [[a, c.name, day(c.start), day(c.end), c.signer] for a, c in FIVE]
back = [[a, f'{c.called_back.day} {c.called_back:%B}'] for a, c in FIVE if c.called_back is not None]
assert len(back) == 1, 'one certificate has been called back'
first = FIVE[0][1]
card = {'name': first.name, 'key': 'a very long number', 'from': day(first.start), 'to': day(first.end), 'issuer': 'an authority'}
PAWN = {'days': 60, 'every': [60, 30, 1], 'out': 45, 'lost': 20}
assert all(PAWN['days'] % n == 0 for n in PAWN['every'])

# ---------- doors, letters and the corner ----------
LIFE = [k.longest_life(date(2026, 3, 14)), k.longest_life(date(2029, 3, 15))]
JIO = [[2, 16], [12, 13], [14, 20], [18, 19]]
assert all(k.partner(a) == b and b * (M - 1) <= STRIP[-1] for a, b in JIO), 'the pairs belong together, and the strip is long enough for them'
used = {PUBLIC, PRIVATE, 3, 21, 11, 17, 5, 25, 4, 8}
assert not used & {n for p in JIO for n in p} and 10 not in {n for p in JIO for n in p}

data = {'note': 'Made by code/make_a2_0404_data.py. It holds what the pages print, and no answers.',
        'M': M, 'players': PLAYERS, 'card': CARD, 'worked': worked, 'yours': YOURS, 'strip': STRIP,
        'q1': Q1, 'q3': Q3, 'q4': q4, 'q5': q5, 'q6': q6, 'q7': {'says': 4},
        'q8': {'today': day(TODAY), 'certificate': card, 'rows': rows, 'called_back': back[0]}, 'q10': PAWN,
        'door': {'life': LIFE}, 'letter': {'word': '1010', 'key': '0110', 'A': ord('A'), 'ask': 'L'}, 'jio': JIO}
target = books / 'typeset' / 'gen' / 'a2-0404.json'
target.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('wrote', target.relative_to(books))
