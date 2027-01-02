# Runs the printed listings of flat B2.2.2 (arrays and lists in one and two dimensions) and writes what its pages print.
#
#   python3 books/code/make_b2_0202_data.py            runs Python and Java
#   python3 books/code/make_b2_0202_data.py --no-java  skips the Java run
#
# It writes books/typeset/gen/b2-0202.json: the listings of the two worked examples, the board of "Stairs and chutes"
# as the lists `jump` and `board` hold it, the worked game row by row, the lists that the questions give, and a strip
# of die rolls for the game. Answers to the questions are not written to that file, and this file does not state
# them. They are worked out and checked by a separate file that is kept out of this repository.
import contextlib
import io
import json
import pathlib
import random
import sys

from run_java import java_until, listing
from stairs_model import many

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'b2-0202.json'
IMPORTS = 'import java.util.ArrayList;\nimport java.util.Arrays;\n'


def run(lines):
    """Runs lines of Python as a program of its own and gives back its names and the lines that it printed."""
    names, shown = {}, io.StringIO()
    with contextlib.redirect_stdout(shown):
        exec('\n'.join(lines), names)
    return names, shown.getvalue().rstrip('\n').split('\n')


# The first worked example: one game of Stairs and chutes.
py_game, jv_game = listing(here / 'stairs.py'), listing(here / 'Stairs.java')
names, out_game = run(py_game)
jump, rolls, trail = names['jump'], names['rolls'], names['trail']
HOME = len(jump) - 1
shown = java_until('\n'.join(jv_game), imports=IMPORTS)
if shown is not None:
    assert shown == (out_game, None), shown
assert [py_game[i].strip() for i in (4, 5, 6)] == ['for roll in rolls:', 'place = jump[place + roll]', 'trail.append(place)']
assert [jv_game[i].strip() for i in (4, 5, 6)] == ['for (int roll : rolls) {', 'place = jump[place + roll];', 'trail.add(place);']

# The second worked example: the block as a list of lists, and the floor of one flat.
py_floor, jv_floor = listing(here / 'floor_of.py'), listing(here / 'FloorOf.java')
names, out_floor = run(py_floor)
board = names['board']
shown = java_until('\n'.join(jv_floor), imports=IMPORTS)
if shown is not None:
    assert shown == (out_floor, None), shown
    print('Python and Java agree on the game and on the floor.')

# The two lists describe one board: every flat from 1 to the last is on it once, and the top floor comes first.
ROWS, COLS = len(board), len(board[0])
assert all(len(row) == COLS for row in board) and sorted(n for row in board for n in row) == list(range(1, HOME + 1))
at = {board[row][col]: (row, col) for row in range(ROWS) for col in range(COLS)}
stairs = [[a, b] for a, b in enumerate(jump) if b > a]
chutes = [[a, b] for a, b in enumerate(jump) if b < a]
ends = [b for a, b in stairs + chutes]
for a, b in stairs + chutes:
    assert at[a][1] == at[b][1], 'a staircase and a chute go straight up or down'
    assert jump[b] == b, 'nobody lands at the foot of another staircase or at the mouth of another chute'
assert jump[0] == 0 and jump[HOME] == HOME and len(set(ends)) == len(ends)

# The worked game, one row for each roll: the flat that the roll asks for, and where the counter ends.
rows, place = [], 0
for roll in rolls:
    asked = place + roll
    place = jump[asked]
    rows.append({'roll': roll, 'asked': asked, 'place': place,
                 'how': 'home' if place == HOME else 'stairs' if place > asked else 'chute' if place < asked else 'stay'})
assert [r['place'] for r in rows] == trail and place == HOME

# What the questions give. The answers are not worked out here.
TURN = [1, 6, 4]                       # "Your turn"
Q2_ROLLS = [6, 2, 5, 6]
Q3_EXTRA = 1                           # the roll that the gecko adds
Q9_TRAIL = [10, 14, 2, 15]             # a trail to work back from
PLAYERS = ['red', 'blue', 'green', 'yellow']
VOUCHERS = [2, 2, 5, 5, 10, 10]        # the six vouchers of question 10, in dollars
LAMPS = [[1, 1, 1], [0, 0, 1], [1, 1, 1], [1, 0, 0], [1, 1, 1]]
for given in (TURN, Q2_ROLLS, [Q3_EXTRA]):
    assert all(1 <= roll <= 6 for roll in given)
py_lamps = listing(here / 'lamps.py')
names, _ = run(py_lamps)
assert names['lamps'] == LAMPS
py_walk = listing(here / 'walk_rows.py')
py_walk_cols = listing(here / 'walk_cols.py')
assert sorted(py_walk[1:3]) != sorted(py_walk_cols[1:3]) and py_walk[3] == py_walk_cols[3], 'the two walks differ in their loops only'
py_roof, jv_roof = listing(here / 'roof.py'), listing(here / 'Roof.java')
names, _ = run(py_roof)
kwh = names['kwh']
shown = java_until('\n'.join(jv_roof + ['System.out.println(Arrays.deepToString(kwh));']), imports=IMPORTS)
if shown is not None:
    assert shown == ([str(kwh)], None), shown

# Question 10 prints what Java leaves after the call that Python reads in another way.
jv_vouchers = None
shown = java_until('ArrayList<Integer> vouchers = new ArrayList<>(Arrays.asList(%s));\nvouchers.remove(5);\nSystem.out.println(vouchers);'
                   % ', '.join(map(str, VOUCHERS)), imports=IMPORTS)
if shown is not None:
    assert shown[1] is None, shown
    jv_vouchers = shown[0][0]

# The pages of every flat in the block of this flat, level by level, from the book's own blueprint.
flats = json.loads((here.parent / 'blueprint' / 'flats.json').read_text())
flats = flats['flats'] if isinstance(flats, dict) else flats
places = json.loads((here.parent / 'blueprint' / 'places.json').read_text())['units']
block = places['B2.2.2']['block']
home = sorted((at['level'], at['flat'], f['pages']) for f in flats for at in [places[f['code']]] if at.get('block') == block)
levels = sorted({level for level, _, _ in home})
pages = [[n for at, _, n in home if at == level] for level in levels]
assert levels == list(range(1, len(levels) + 1)) and len({len(row) for row in pages}) > 1, 'the question needs rows of different lengths'

py_gecko = listing(here / 'gecko_pages.py')     # the gecko's sum of the pages, which question 13 breaks

# Door 2 prints what Python shows after the gecko's short cut.
_, out_alias = run(['grid = [[0] * 5] * 4', 'grid[0][0] = 9', 'print(grid)'])

# How long a game for two lasts: the middle one of many games played by code/stairs_model.py with one seed.
GAMES, SEED = 20000, 2202
lasted = many(jump, 2, GAMES, SEED)
model = {'games': GAMES, 'games_text': f'{GAMES:,}', 'players': 2, 'half': lasted[GAMES // 2 - 1]}

# A strip of die rolls for a class with no die. The seed was picked so that these rolls finish a game for one, two,
# three or four players, and so that a pair meets two staircases, a chute and a roll that rule 4 of the game does not use.
STRIP_SEED, STRIP_ROLLS = 436, 36
dice = random.Random(STRIP_SEED)
strip = [dice.randint(1, 6) for _ in range(STRIP_ROLLS)]


def play_strip(players):
    """Plays the strip in turn. Gives back how many of its rolls the game takes, or None when nobody gets home."""
    places = [0] * players
    for i, roll in enumerate(strip):
        who = i % players
        if places[who] + roll < len(jump):
            places[who] = jump[places[who] + roll]
        if places[who] == HOME:
            return i + 1


assert all(play_strip(players) is not None for players in (1, 2, 3, 4)), 'the printed rolls must finish a game'

out = {
    'py_game': py_game, 'jv_game': jv_game, 'out_game': out_game,
    'py_floor': py_floor, 'jv_floor': jv_floor, 'out_floor': out_floor,
    'jump': jump, 'board': board, 'home': HOME, 'rows': ROWS, 'cols': COLS,
    'stairs': stairs, 'chutes': chutes,
    'rolls': rolls, 'worked': rows,
    'turn': TURN, 'q2_rolls': Q2_ROLLS, 'q3_extra': Q3_EXTRA, 'q9_trail': Q9_TRAIL,
    'players': PLAYERS, 'vouchers': VOUCHERS, 'lamps': LAMPS, 'py_lamps': py_lamps,
    'py_walk': py_walk, 'py_walk_cols': py_walk_cols, 'py_roof': py_roof, 'jv_roof': jv_roof, 'kwh': kwh,
    'pages': pages, 'py_gecko': py_gecko, 'out_alias': out_alias[0], 'strip': strip, 'model': model,
}
if jv_vouchers is None:                 # without Java, keep the line that the last run with Java wrote
    jv_vouchers = json.loads(out_file.read_text())['jv_vouchers']
out['jv_vouchers'] = jv_vouchers
out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print('Wrote', out_file.relative_to(here.parent))
