"""Writes typeset/gen/a1-0202.json: what the pages of flat A1.2.2, text, images, sound and video in bits, print.
The rows of hands, the mats, the cheer and the sizes come from desks.py. This file checks that they are what the
questions say, and states no answers.   python3 books/code/make_a1_0202_data.py"""
import json
import pathlib

import desks

books = pathlib.Path(__file__).resolve().parent.parent

# The worked example: one row at four desks, and the sizes of four bigger things. "Your turn": another row.
WORKED, TURN = '01001101', '01010011'
PAGE, SOUND, PHOTO, FILM = 2000, (48000, 2, 10), (4000, 3000, 3), (1920, 1080, 3, 30, 10)
# Question 1: a row, and a letter whose row is missing. Question 2: the 7 in two ways. Question 3: 24 mats without their width.
ROW, LETTER, SEVEN, SCORE = '01001011', 'T', 7, 250
MATS, WIDTHS = ('11111000', '11100001', '10010110'), (6, 4)
# Question 4: more colours. Question 5: the cheer. Question 6: one number is missing in each message. Question 7: a limit.
PICTURE, DEPTHS, COLOURS = (12, 8), (1, 2, 3, 4), 20
CUP = ('000100100000', '000010010000', '011111111000', '011111111110', '011111111010', '011111111110', '001111110000', '111111111100')
SECONDS, RATES, LEVEL_BITS = 4, (2, 4), 3
LONG, MESSAGES = 320, {'text': (None, 8), 'picture': (16, None, 2), 'sound': (8, None, 10), 'film': (8, 4, 1, None, 5)}
CHEER, LIMIT = (16, 8, 10), 700
# Question 8: how a picture file begins. Question 9: one station in three scripts. Question 10: a sticker. Question 11: a nurse on home visits.
BEGINS = ('01000111', '01001001', '01000110')
STATION, ROOM = {'Latin': 'Simei', 'Chinese': '\u56db\u7f8e', 'Tamil': '\u0bb8\u0bc0\u0bae\u0bc6\u0baf\u0bcd'}, 12
STICKER, STICKER_LIMIT = (512, 512, 4, 30, 3), 256 * 1024
HEART, KNEE = (4000, 16, 30), (1600, 1200, 24)
# The doors and the letters.
LINE, LABEL, LABEL_COLOURS, SURNAMES = (8000, 8), (400, 300), ('black', 'white', 'red'), 80000
WORD, WIDE_HIGH, HEX_COLOUR = 'jalape\u00f1o', (12, 8), '#1E6F5C'


def product(numbers):
    n = 1
    for x in numbers:
        n *= x
    return n


# ---------- the worked example ----------
worked = {'row': WORKED, 'worth': desks.WORTH, 'number': desks.at_number_desk(WORKED), 'letter': desks.at_letter_desk(WORKED),
          'adds': [w for w, hand in zip(desks.WORTH, WORKED) if hand == '1'], 'percent': round(100 * desks.at_loudness_desk(WORKED))}
assert sum(worked['adds']) == worked['number'] and desks.row(worked['number']) == WORKED
sizes = {'text': PAGE, 'sound': product(SOUND), 'photo': product(PHOTO), 'film': product(FILM)}
assert sizes['text'] < sizes['sound'] < sizes['photo'] < sizes['film'], 'the table goes from the smallest to the largest'
assert desks.at_letter_desk(TURN) and TURN != WORKED and len(TURN) == 8

# ---------- landing 1 ----------
of_letter = desks.row(ord(LETTER))
assert desks.at_letter_desk(ROW) and desks.at_number_desk(ROW) != desks.at_number_desk(of_letter)
assert all(desks.at_letter_desk(desks.row(n)) is None for n in range(128, 256)), 'the list ends at 127'
as_number, as_sign = desks.row(SEVEN), desks.row(ord(str(SEVEN)))
assert len(desks.differ(as_number, as_sign)) == 2, 'two hands change a number below 10 into its character'
assert all(desks.differ(desks.row(n), desks.row(ord(str(n)))) == desks.differ(as_number, as_sign) for n in range(10)), 'the same two hands for every digit'
assert SCORE < 256 and len(str(SCORE)) == 3
mats = ''.join(MATS)
assert len(mats) == 24 and all(len(mats) % w == 0 for w in WIDTHS) and WIDTHS[0] * WIDTHS[1] == len(mats)
upright = desks.at_picture_desk(mats, WIDTHS[1])
assert upright[0] == '1' * WIDTHS[1] and len(set(upright)) == 6, 'at the right width no two rows are the same, and the top one is full'

# ---------- landing 2 ----------
assert len(CUP) == PICTURE[1] and all(len(r) == PICTURE[0] and set(r) == {'0', '1'} for r in CUP), 'the cup is 12 mats wide and 8 high'
assert DEPTHS[0] == 1 and desks.picture_bits(*PICTURE, 1) == product(PICTURE)
assert all(desks.values(b + 1) == 2 * desks.values(b) for b in DEPTHS)
assert desks.bits_for(COLOURS) not in DEPTHS, 'twenty colours need more bits than the table has'
few, many = (desks.samples(r, SECONDS) for r in RATES)
assert many[::2] == few, 'the first measurements come back'
assert max(few) < max(many) < desks.values(LEVEL_BITS), 'the loudest moment falls between two of the first measurements'
assert all(abs(desks.cheer(i / RATES[0]) - s) < 0.01 for i, s in enumerate(few)), 'at each dotted line the wave meets a whole level'
assert abs(desks.cheer(many.index(max(many)) / RATES[1]) - max(many)) < 0.01 and many.count(max(many)) == 1, 'so it does at its loudest moment'
missing = {}
for name, numbers in MESSAGES.items():
    rest = product(n for n in numbers if n is not None)
    assert numbers.count(None) == 1 and LONG % rest == 0, name
    missing[name] = LONG // rest
assert min(missing.values()) > 1 and len(set(missing.values())) == len(missing)
rate, depth, long = CHEER
assert desks.sound_bits(*CHEER) > LIMIT and desks.sound_bits(rate // 2, depth, long) == desks.sound_bits(rate, depth // 2, long) <= LIMIT
assert desks.sound_bits(rate // 2 + 1, depth, long) > LIMIT and desks.sound_bits(rate, depth // 2 + 1, long) > LIMIT, 'one more does not fit, on either way'

# ---------- landings 3 and 4 ----------
assert all(desks.at_letter_desk(b) for b in BEGINS)
fits = {script: desks.text_bits(name) // 8 <= ROOM for script, name in STATION.items()}
assert sorted(fits.values()) == [False, True, True], 'one of the three names does not fit'
assert all(desks.text_bits(c) in (8, 24) for name in STATION.values() for c in name), 'a character of these names takes one byte or three'
one = product(STICKER[:3])
whole = one * STICKER[3] * STICKER[4]
assert whole % STICKER_LIMIT == 0 and (whole // 4) % STICKER_LIMIT == 0, 'both come out as whole numbers of limits'
assert desks.sound_bits(*HEART) % 8000 == 0 and desks.picture_bits(*KNEE) % 8 == 0

# ---------- the doors and the letters ----------
assert product(LINE) * 60 % 8 == 0
now, four, five = (desks.bits_for(len(LABEL_COLOURS) + n) for n in range(3))
assert now == four < five, 'the fourth colour is free, and the fifth is not'
assert desks.picture_bits(*LABEL, five) % 8 == 0
assert desks.values(desks.bits_for(SURNAMES) - 1) < SURNAMES
assert len(WORD) == 8 and sum(1 for c in WORD if desks.text_bits(c) > 8) == 1
assert len(HEX_COLOUR) == 7 and int(HEX_COLOUR[1:], 16)

out = {
    'note': 'Made by code/make_a1_0202_data.py. It holds what the pages print, and no answers.',
    'worked': worked, 'sizes': {'page': PAGE, 'sound': SOUND, 'photo': PHOTO, 'film': FILM, 'bytes': sizes}, 'turn': TURN,
    'q1': {'row': ROW, 'letter': LETTER}, 'q2': {'seven': SEVEN, 'score': SCORE}, 'q3': {'mats': MATS, 'widths': WIDTHS},
    'q4': {'picture': PICTURE, 'cup': CUP, 'depths': DEPTHS, 'first': {'colours': desks.values(1), 'bits': product(PICTURE)}, 'colours': COLOURS},
    'q5': {'seconds': SECONDS, 'rate': RATES[0], 'bits': LEVEL_BITS, 'top': desks.values(LEVEL_BITS) - 1, 'wave': desks.line(80, SECONDS)},
    'q6': {'long': LONG, 'messages': MESSAGES}, 'q7': {'cheer': CHEER, 'bits': desks.sound_bits(*CHEER), 'limit': LIMIT},
    'q8': {'begins': BEGINS}, 'q9': {'room': ROOM, 'codes': {script: len(name) for script, name in STATION.items()}},
    'q10': {'sticker': STICKER, 'limit': STICKER_LIMIT, 'kb': STICKER_LIMIT // 1024}, 'q11': {'heart': HEART, 'knee': KNEE},
    'door1': LINE, 'door5': {'size': LABEL, 'colours': LABEL_COLOURS}, 'door6': SURNAMES,
    'letters': {'word': WORD, 'picture': WIDE_HIGH, 'colour': HEX_COLOUR},
}
(books / 'typeset' / 'gen').mkdir(exist_ok=True)
(books / 'typeset' / 'gen' / 'a1-0202.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote typeset/gen/a1-0202.json')
