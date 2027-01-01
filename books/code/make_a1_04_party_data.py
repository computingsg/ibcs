# Works out what the block party of floor A1.4 prints: the mixed review of the whole of Blk A1. The model is old_game.py.
#
#   python3 books/code/make_a1_04_party_data.py
#
# It writes books/typeset/gen/a1-04-party.json, with the numbers of the two machines and nine bytes of the cartridge, and
# books/typeset/art/a1-04-room.svg, the picture on both screens. Answers to the questions are not written to these files,
# and this file does not state them. They are worked out and checked by a separate file that is kept out of this repository.
import itertools
import json
import pathlib

import old_game as g

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-04-party.json'
room_file = here.parent / 'typeset' / 'art' / 'a1-04-room.svg'
hexa = lambda n: format(n, '02X')

GECKO = next(x for name, x, y in g.STANDS if name == 'gecko')
ROUND, PHOTO = 100, 4_100_000                         # the seconds that a beginner lasts, and the bytes of one photo
RUNS, LARGE = [1, 6000], (1920, 960)                  # how often two old instructions come, and the picture on the phone

# question 1: the place and the step are chosen so that the two machines would give two different sums
left = {g.PLACE: GECKO, g.STEP: g.chosen(1, 0)}
short, wide = g.carry_out(g.WALK, left), g.carry_out(g.WALK, left, bits=64)
assert short[1]['ac'] < 256 <= wide[1]['ac'] and 0 <= short[-1]['ram'][g.PLACE] < g.WIDE <= wide[-1]['ram'][g.PLACE]
assert GECKO != short[-1]['ram'][g.PLACE]

# question 2: with both buttons the program takes a byte that is none of the three steps, and the gecko goes further than a step
both = g.chosen(1, 1)
assert both not in g.TABLE and g.signed(both) > max(g.TABLE[:2])
wanted = [int(l and not r) for l, r in itertools.product((0, 1), repeat=2)]
tried = [int(not (l and r)) for l, r in itertools.product((0, 1), repeat=2)]
assert wanted != tried and wanted[3] == tried[3], 'the first try mends the row that it was made for, and not every other row'

# question 3: without a brake the app is faster than the handheld by a round number
assert g.app_pace() % g.pace() == 0 and g.app_pace() > 10 * g.pace()

# question 4: only one choice of the three parts of the handheld gives a whole number of saved games
sizes = [sum(c) for k in (1, 2, 3) for c in itertools.combinations((g.RAM, g.ROM, g.REGISTERS), k)]
assert sum(PHOTO % n == 0 for n in sizes if n > g.REGISTERS) == 1

# question 6: each of the two ways is the better one for one of the two instructions
assert g.anew(RUNS[0]) < g.kept(RUNS[0]) and g.anew(RUNS[1]) > g.kept(RUNS[1])
assert LARGE[0] % g.WIDE == 0 and LARGE[0] // g.WIDE == LARGE[1] // g.HIGH

data = {
    'table': [hexa(b) for b in g.TABLE], 'walk': [hexa(b) for b in g.WALK],
    'place': hexa(GECKO), 'step': hexa(g.chosen(1, 0)), 'start': '00',
    'dots': [g.WIDE, g.HIGH], 'large': LARGE,
    'ticks': g.TICKS, 'ticks_each': g.TICKS_EACH, 'ram': g.RAM, 'rom': g.ROM, 'registers': g.REGISTERS,
    'phone': g.PHONE, 'each': g.EACH, 'round': ROUND, 'photo': PHOTO,
    'rooms': g.ROOMS,
    'translate': g.TRANSLATE, 'again': g.AGAIN, 'runs': RUNS,
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')

# the picture: one path for all dark dots, so that no light line shows between two of them
path = ''
for y, row in enumerate(g.picture()):
    x = 0
    for dark, run in itertools.groupby(row):
        n = len(list(run))
        if dark == '#': path += f'M{x} {y}h{n}v1h-{n}z'
        x += n
room_file.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {g.WIDE} {g.HIGH}"><path fill="#26301c" d="{path}"/></svg>\n')
print(f'block party A1.4: nine bytes, two machines and {g.ROOMS} rooms agree with the model; wrote {out_file.name} and {room_file.name}')
