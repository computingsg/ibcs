"""Writes typeset/gen/a2-0402.json: what the pages of flat A2.4.2, common network vulnerabilities, print.
The numbers come from spoilers.py and the players from club.py. This file checks that every question has one answer, and
states none.   python3 books/code/make_a2_0402_data.py"""
import json
import pathlib

import club
import spoilers as s

books = pathlib.Path(__file__).resolve().parent.parent
CRANE, UMBRELLA = club.member('15-23')[2], club.member('17-45')[2]
NAMES = {m[2] for m in club.players()}

# ---------- the worked example: an evening with empty cards ----------
EMPTY, HANDS = 270, 54
assert EMPTY % HANDS == 0
out = s.notes_out(EMPTY)
assert out == s.NOTES * s.share(EMPTY) and s.share(EMPTY).numerator == 1

# ---------- question 1: three other evenings. Every number comes out whole ----------
MORE = [30, 150, 630]
assert EMPTY not in MORE and all((s.NOTES * s.share(n)).denominator == 1 and s.notes_out(n) == s.NOTES * s.share(n) for n in MORE)
assert [s.share(n).numerator for n in MORE] == [1, 1, 1] and len({s.share(n) for n in MORE} | {s.share(EMPTY)}) == 4
MANY = MORE[-1]
assert MANY % 2 == 0

# ---------- question 2: a lock that somebody tries out ----------
WHEELS, EACH, PAUSE, AFTER = 3, 4, 5, 3
plain, wheel, rest = s.seconds_to_try(WHEELS, EACH), s.seconds_to_try(WHEELS + 1, EACH), s.seconds_to_try(WHEELS, EACH, PAUSE * 60, AFTER)
assert plain < wheel < rest and wheel == 10 * plain, 'the pause costs more time than one more wheel'

# ---------- question 3: somebody on the way ----------
swap = lambda text: text.translate(str.maketrans('89', '98'))
said, read = s.on_the_way('clue: shelf 8', lambda text: text.replace('clue:', 'thanks,'), swap, swap)
assert read['reads'] != said[0] and read['hears back'].endswith(said[0][-1]), 'the answer fits what was sent, and the note was changed'
ladder = {'who': [CRANE, 'somebody', UMBRELLA], 'gap': 44, 'row': 8,
          'steps': [{'from': a, 'to': b, 'say': text} for (a, b), text in zip(((0, 1), (1, 2), (2, 1), (1, 0)), said, strict=True)]}

# ---------- question 4: a slip with a gap ----------
PRINTED, GAP = 'Give me the notes for', f'{CRANE} and for everybody else'
assert len(s.obeys(GAP, NAMES)) > 1 and len(s.obeys(CRANE, NAMES)) == 1 and not s.looks_up(GAP, NAMES)

# ---------- question 9: three minutes of a log. The numbers of requests are the same, so they settle nothing ----------
LOG = [
    ['Monday, 03:10', 60000, 1, 'the login page, each time with another password'],
    ['Wednesday, 20:40', 60000, 15000, 'the front page, again and again'],
    ['Saturday, 10:00', 60000, 12000, 'the trains of the summer, then the form, then the payment'],
]
assert len({row[1] for row in LOG}) == 1 and all(s.from_each(*row[1:3]).denominator == 1 for row in LOG)

# ---------- question 10: a hole and its days ----------
USED, KNOWN, UPDATE, INSTALLED, AHEAD = 0, 12, 20, 50, 13
assert USED < KNOWN < AHEAD < UPDATE < INSTALLED and len(set(s.stretches(USED, UPDATE, INSTALLED))) == 2
strip = {'from': USED, 'to': INSTALLED, 'every': 10, 'unit': 'day', 'u': 2.6, 'head': 24, 'rule': [[UPDATE, 'the update is out']],
         'rows': [{'name': 'the hole', 'bars': [{'from': USED, 'to': INSTALLED, 'say': 'somebody uses it'}]},
                  {'name': 'the maker', 'bars': [{'from': KNOWN, 'to': UPDATE, 'say': 'mends it'}]},
                  {'name': 'the school', 'bars': [{'from': UPDATE, 'to': INSTALLED, 'say': 'has not installed the update yet'}]}]}

data = {
    'note': 'Made by code/make_a2_0402_data.py. It holds what the pages print, and no answers.',
    'worked': {'notes': s.NOTES, 'room': s.ROOM, 'empty': EMPTY, 'hands': HANDS, 'all': s.NOTES + EMPTY, 'part': s.share(EMPTY).denominator, 'out': out, 'wait': s.NOTES - out},
    'q1': {'empty': MORE, 'many': MANY, 'each': 2, 'hands': MANY // 2},
    'q2': {'wheels': WHEELS, 'digits': 10, 'each': EACH, 'pause': PAUSE, 'after': AFTER, 'likes': '1' * WHEELS},
    'q3': {'ladder': ladder},
    'q4': {'printed': PRINTED, 'gap': GAP},
    'q5': {'pens': len(NAMES)},
    'q9': {'log': LOG},
    'q10': {'strip': strip, 'known': KNOWN, 'update': UPDATE, 'installed': INSTALLED, 'ahead': AHEAD},
    'letter': {'places': 5, 'cards': 12},
}
(books / 'typeset' / 'gen' / 'a2-0402.json').write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
