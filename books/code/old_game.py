"""An old game in a new phone: a handheld of 1989, its game, and the app that plays the same game on a phone of today.
The model of the problem set of A1.4, the review of the whole of Blk 1. The game, the handheld and the phone are our own: no number here is the number
of a product. Real ones worked in the same way, with other numbers.

The handheld has one core of 8 bits. Its clock makes a million ticks a second, and each instruction takes four of them.
It has 8 KB of RAM, a cartridge with 32 KB of ROM, a screen of 128 by 64 dots that are dark or light, and eight buttons.
Three instructions are enough for the page. Each has two bytes: a code, and the place of a byte in RAM.

  1A n   copy the byte at place n of RAM into AC
  2A n   add the byte at place n of RAM to AC
  3A n   copy AC to place n of RAM

  carry_out(program, ram, bits=8)   what AC and the RAM hold after each instruction. bits: the width of AC
  chosen(left, right)               the byte of the cartridge that the program takes as the step of the gecko
  pace(), app_pace()                the instructions of the game that are carried out in a second, on each of the two
  anew(n), kept(n)                  the instructions of the phone for one old instruction that is carried out n times
  picture()                         one room of the game, 64 rows of 128 dots

This file states no answer. Run it by itself for its tests."""
TICKS, TICKS_EACH, RAM, ROM, WIDE, HIGH = 1_000_000, 4, 8 * 1024, 32 * 1024, 128, 64
PHONE, EACH = 2_000_000_000, 40                       # instructions of one core of the phone a second, and for one old instruction
ROOMS, ACROSS, DOWN = 96, 16, 8                       # the rooms of the game, and the tiles of a room, 8 by 8 dots each
REGISTERS = 8                                         # the bytes of all registers together
TRANSLATE, AGAIN = 1000, 5                            # to translate an old instruction, and to run its translation once
BUTTONS = ['up', 'down', 'left', 'right', 'jump', 'tongue', 'start', 'pause']          # the bits of the byte, from the left

TABLE = [0x00, 0x02, 0xFE]                            # the steps: stand still, two dots to the right, two dots to the left
WALK = [0x1A, 0x40, 0x2A, 0x41, 0x3A, 0x40]           # the three instructions that stand behind the table in the cartridge
PLACE, STEP = 0x40, 0x41


def carry_out(program, ram, bits=8):
    ram, ac, rows = dict(ram), 0, []
    for code, n in zip(program[::2], program[1::2]):
        if code == 0x1A: ac = ram[n]
        elif code == 0x2A: ac = (ac + ram[n]) % 2 ** bits
        elif code == 0x3A: ram[n] = ac % 2 ** bits
        else: raise ValueError(f'{code:02X} is no instruction of this page')
        rows.append({'ac': ac, 'ram': dict(ram)})
    return rows


def chosen(left, right):
    return (TABLE + WALK)[2 * left + right]


def signed(byte):
    """What a step does to a place that is one byte: from 80 on, the sum runs past the end of the byte."""
    return byte - 256 if byte >= 128 else byte


def pace():
    return TICKS // TICKS_EACH


def app_pace():
    return PHONE // EACH


def anew(n):
    return n * EACH


def kept(n):
    return TRANSLATE + n * AGAIN


# ---------- one room of the game, drawn with tiles and with figures that stand on them ----------
TILES = {
    '.': ['........'] * 8,
    '#': ['########', '#.##.###', '########', '........', '........', '........', '........', '........'],
    'B': ['########', '#.##.###', '########', '#...#...', '########', '..#...#.', '########', '#...#...'],
    'H': ['..#..#..', '..#..#..', '..####..', '..#..#..', '..#..#..', '..#..#..', '..####..', '..#..#..'],
    'X': ['########', '#.#..#.#', '########', '..#..#..', '..#..#..', '..#..#..', '..####..', '..#..#..'],
    'W': ['.######.', '.#..#.#.', '.#..#.#.', '.######.', '.#..#.#.', '.#..#.#.', '.######.', '........'],
    'N': ['.######.', '.#....#.', '.######.', '.#....#.', '.######.', '.#....#.', '.######.', '........'],
    't': ['########', '.##..##.', '.######.', '.######.', '..####..', '..####..', '..####..', '........'],
    'j': ['########', '..####..', '..####..', '..####..', '..#..#..', '..#..#..', '..#..#..', '........'],
    'o': ['########', '........', '........', '........', '........', '........', '........', '........'],
    'p': ['........', '.#..#...', '..##..#.', '...#.#..', '..####..', '..####..', '...##...', '...##...'],
    'D': ['########', '#......#', '#.####.#', '#.#..#.#', '#.####.#', '#.....##', '#......#', '#......#'],
}
ROOM = ['.W..H.ottjo..W..',
        '####X###########',
        '.N..H.......H.N.',
        '############X###',
        '.W..N.ojtto.H...',
        '####X###########',
        '.p..H.N..D..W.p.',
        'BBBBBBBBBBBBBBBB']
FIGURES = {
    'gecko': ['............##..', '.............##.', '..####........#.', '.##.########.##.', '.##############.', '..############..', '...##....##.....', '..##....##......'],
    'moth': ['.#....#.', '..#..#..', '##.##.##', '########', '.######.', '###..###', '##....##', '........'],
    'cat': ['.#.#....', '.###...#', '.#.#...#', '.###...#', '..####.#', '..######', '..#####.', '..#..#..'],
}
STANDS = [('gecko', 58, 16), ('moth', 42, 16), ('moth', 20, 31), ('cat', 114, 32)]


def picture():
    dots = [''.join(TILES[t][y] for t in row) for row in ROOM for y in range(8)]
    grid = [list(r) for r in dots]
    for name, x0, y0 in STANDS:
        shape = FIGURES[name]
        for y, row in enumerate(shape):
            for x, v in enumerate(row):
                # a light edge of one dot goes round a figure, so that it stands out from what is behind it. Its feet touch the ledge
                for yy in range(y - 1, min(y + 2, len(shape))):
                    for xx in range(x - 1, x + 2):
                        if v == '#' and 0 <= y0 + yy < HIGH and 0 <= x0 + xx < WIDE and not (0 <= yy < len(shape) and 0 <= xx < len(row) and shape[yy][xx] == '#'):
                            grid[y0 + yy][x0 + xx] = '.'
        for y, row in enumerate(shape):
            for x, v in enumerate(row):
                if v == '#': grid[y0 + y][x0 + x] = '#'
    return [''.join(r) for r in grid]


if __name__ == '__main__':
    assert len(ROOM) == DOWN and all(len(r) == ACROSS for r in ROOM) and all(len(t) == 8 and all(len(r) == 8 for r in t) for t in TILES.values())
    room = picture()
    assert len(room) == HIGH and all(len(r) == WIDE and set(r) <= {'#', '.'} for r in room)
    assert (WIDE, HIGH) == (ACROSS * 8, DOWN * 8) and len(BUTTONS) == 8
    # a step to the left and a step to the right move the gecko by the same way, wherever it stands on the screen
    for place in range(2, WIDE - 2):
        for left, right in ((0, 0), (0, 1), (1, 0)):
            step = chosen(left, right)
            end = carry_out(WALK, {PLACE: place, STEP: step})[-1]['ram'][PLACE]
            assert end == place + 2 * (right - left) == place + signed(step)
    assert all(anew(n) == EACH * n and kept(n) == TRANSLATE + AGAIN * n for n in (1, 7, 90))
    print('the model of the old game agrees with itself')
