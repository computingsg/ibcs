# Works out what the block party of A1.2 (floor 02 of Blk A1) prints, from the models seven_bars.py and logic_model.py.
#
#   python3 books/code/make_a1_02_party_data.py
#
# It writes books/typeset/gen/a1-02-party.json: the ten digits as sets of bars, the byte of the worked example, the
# bytes on the cable, an empty truth table, an empty map, and the size of a photo. Answers to the questions are not
# written to that file, and this file does not state them. They are worked out and checked by a separate file that is
# kept out of this repository.
import json
import pathlib

import seven_bars as s
from logic_model import best, map_picture, table

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-02-party.json'
byte = lambda sign: int(sign, 16)

EXAMPLE, KEPT, ZERO = 6, 5, 48                      # the digit drawn large, the digit of question 1, and the number of the character 0
POINTS, SHOWS, OTHER = 8, 0, 7                      # question 2: what two teams have, and what the board shows for the first
SWITCHES, TEAMS, BAR = 'XYZ', 8, 'e'                # question 4: three switches, the teams 0 to 7, and one bar
PHOTO, MESSAGE = (2000, 1500, 3), 'Tug of war: 2 to 1'
POINTS_ON_THE_CABLE, LAST = [['66', '06'], ['4F', '6F']], ['38', '77', '76']

# the worked example is another digit than the one that question 1 asks for, and no byte of question 1 stands on the page
given = [s.hexa(s.byte_of(s.DIGITS[EXAMPLE]))] + sum(POINTS_ON_THE_CABLE, []) + LAST
assert EXAMPLE != KEPT and s.hexa(s.byte_of(s.DIGITS[KEPT])) not in given and ord('0') == ZERO
assert s.digit(s.lit(s.byte_of(s.DIGITS[KEPT]) + 1)) is None, 'one more is not always the next digit'

# one dark bar explains what the two teams of question 2 see, and no other bar does
blame = [x for x in s.BARS if s.mixed_up(x).get(POINTS) == SHOWS and OTHER in s.still_right(x)]
assert len(blame) == 1 and 1 < len(s.still_right(blame[0])) < 10

# the board that lights a bar with a 0 shows no digit when it gets the old byte
assert s.digit(s.lit(s.byte_of(s.DIGITS[EXAMPLE]), by=0)) is None

# the circuit of question 4 has one best map, with groups that overlap, and a shorter rule than its rows
E = s.column(BAR, TEAMS)
rows_with_1 = [n for n, v in enumerate(E) if v]
assert len(best(SWITCHES, rows_with_1)) == 1 and 2 < len(rows_with_1) < TEAMS - 2
empty = table(SWITCHES, [('E', 'X')])
empty['rows'] = [r[:3] + [None] for r in empty['rows']]

# every byte on the cable is a digit, and the last three bytes are not
assert all(s.digit(s.lit(byte(b))) is not None for side in POINTS_ON_THE_CABLE for b in side)
assert all(s.digit(s.lit(byte(b))) is None and s.bits(byte(b))[0] == '0' for b in LAST)
assert s.photo(*PHOTO) % 10**6 == 0 and s.photo(*PHOTO) % s.text(MESSAGE) == 0

data = {
    'bars': s.BARS, 'digits': s.DIGITS,
    'example': {'n': EXAMPLE, 'lit': s.DIGITS[EXAMPLE], 'bits': s.bits(s.byte_of(s.DIGITS[EXAMPLE])), 'hex': given[0]},
    'kept': KEPT, 'zero': ZERO, 'points': POINTS, 'shows': SHOWS, 'other': OTHER,
    'teams': TEAMS, 'bar': BAR, 'table': empty, 'map': map_picture(SWITCHES, []),
    'photo': dict(zip(('width', 'height', 'bytes'), PHOTO)), 'message': MESSAGE,
    'cable': POINTS_ON_THE_CABLE, 'last': LAST,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'block party A1.2: the board, its bytes, one dark bar and the circuit of bar {BAR} agree with the models; wrote {out_file.name}')
