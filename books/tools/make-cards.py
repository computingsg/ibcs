#!/usr/bin/env python3
# Draws the picture cards of Blk 3: eight pictures, four borders and the eight whole cards, as SVG for print and site.
#   books/typeset/art/card-003.svg ...      the picture alone, 82 x 122 units, without letters
#   books/typeset/art/frame-animals.svg ... the border alone, 50 x 70 units, empty inside
#   books/typeset/art/face-003.svg ...      the whole card, 50 x 70 units, with its number and its title as outlines
#   books/typeset/art/card-back.svg         the back of every card, with a white field for the number of a copy
#   pip install fonttools
#   python3 books/tools/make-cards.py           writes the files
#   python3 books/tools/make-cards.py --check   says which files differ from what it would write, and writes nothing
# Numbers, titles and borders come from books/code/cards.json. Everything is made of plain shapes: thick lines in one ink,
# flat colours, no blends. A border is told by its pattern (leaves, dots, zigzags, waves), so it can be read in grey.
# In a picture the corner at the top left, 26 x 16, is covered by the number, and the lowest 22 units by the title on a
# large card: nothing that matters is there. Drawn for this workbook and shared like its pages, under CC BY-NC-SA 4.0.
import json
import math
import pathlib
import sys

books = pathlib.Path(__file__).resolve().parent.parent
art = books / 'typeset' / 'art'
DATA = json.loads((books / 'code' / 'cards.json').read_text(encoding='utf-8'))
CARDS = [dict(zip(DATA['cols']['Card'], r)) for r in DATA['print']['Card']]
BORDER = dict(DATA['print']['Series'])

INK, WHITE = '#1d1d24', '#ffffff'
# the colours of the kit (typeset/theme.typ): a strong one, a dark one and a light one for each series
SERIES = {'Animals': ('#30a46c', '#1c7a4c', '#ddf5e8'), 'Food': ('#e5484d', '#b3282d', '#fde8e8'),
          'Games': ('#ffc42e', '#955c05', '#fdf0d5'), 'Places': ('#2f86e0', '#1f5fa8', '#e2effc')}
HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s">\n'


def num(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def d(*parts):
    """The path data from letters and points: d('M', (1, 2), 'L', (3, 4), 'Z')."""
    return ' '.join(p if isinstance(p, str) else ' '.join(num(v) for v in p) for p in parts)


def tag(name, **a):
    return f'<{name} ' + ' '.join(f'{k.replace("_", "-")}="{num(v) if isinstance(v, (int, float)) else v}"' for k, v in a.items()) + '/>'


def path(data, fill='none', line=INK, w=1.7, **more):
    a = {'d': data, 'fill': fill}
    if line:
        a.update(stroke=line, stroke_width=w, stroke_linejoin='round', stroke_linecap='round')
    a.update(more)
    return tag('path', **a)


def poly(points, fill, line=INK, w=1.7, **more):
    return path(d('M', *[p for q in points for p in ('L', q)][1:], 'Z'), fill, line, w, **more)


def circle(x, y, r, fill, line=INK, w=1.7):
    a = {'cx': x, 'cy': y, 'r': r, 'fill': fill}
    if line:
        a.update(stroke=line, stroke_width=w)
    return tag('circle', **a)


def box(x, y, w, h, fill, line=INK, lw=1.7, r=0):
    a = {'x': x, 'y': y, 'width': w, 'height': h, 'fill': fill}
    if r:
        a['rx'] = r
    if line:
        a.update(stroke=line, stroke_width=lw, stroke_linejoin='round')
    return tag('rect', **a)


def group(items, **a):
    return '<g ' + ' '.join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items()) + '>' + ''.join(items) + '</g>'


def turned(items, angle, x, y):
    return group(items, transform=f'rotate({num(angle)} {num(x)} {num(y)})')


def clipped(name, shape, items):
    """Items that are seen only inside a shape."""
    return f'<clipPath id="{name}">{shape}</clipPath>' + group(items, clip_path=f'url(#{name})')


class Dice:
    """The same small numbers at every run: for tiles that are not all of one tone."""
    def __init__(self, seed):
        self.n = seed

    def roll(self, sides):
        self.n = (self.n * 1103515245 + 12345) % 2147483648
        return (self.n >> 16) % sides


# ---------- the eight pictures, 82 x 122 ----------
def ice_ball():
    skin, dark = '#c98d5f', '#a86f45'
    ball = circle(43, 47, 28.5, WHITE, None)
    syrup = [
        # three syrups run down from the top, and white ice stays below
        path(d('M', (8, 8), 'L', (36, 8), 'L', (35, 40), 'C', (35, 50), (31, 50), (30, 43), 'C', (29, 52), (27, 64), (23, 62), 'C', (19, 60), (21, 49), (19, 48), 'C', (17, 48), (18, 56), (13, 56), 'Z'), '#e5484d', None),
        path(d('M', (35, 8), 'L', (57, 8), 'L', (56, 36), 'C', (56, 44), (53, 45), (52, 38), 'C', (51, 46), (50, 57), (46, 57), 'C', (42, 57), (43, 45), (40, 45), 'C', (37, 45), (37, 52), (35, 45), 'Z'), '#ffc42e', None),
        path(d('M', (56, 8), 'L', (80, 8), 'L', (80, 52), 'C', (77, 62), (74, 64), (72, 56), 'C', (70, 49), (68, 52), (67, 60), 'C', (66, 68), (61, 66), (61, 56), 'C', (61, 47), (57, 48), (56, 38), 'Z'), '#30a46c', None),
        # the grain of the ice
        *[path(d('M', (x, y), 'L', (x + 2.6, y - 1.4)), line='#9fb6c9', w=1.1) for x, y in ((31, 66), (38, 62), (45, 65), (52, 60), (40, 70), (50, 69), (57, 71), (33, 58))],
        *[path(d('M', (x, y), 'L', (x + 2.4, y + 1.2)), line=WHITE, w=1.2) for x, y in ((24, 34), (30, 27), (45, 31), (41, 24), (62, 36), (66, 44), (60, 27), (26, 42))],
    ]
    return [
        box(0, 0, 82, 122, '#fde8e8', None),
        circle(43, 47, 38, '#fbd3d3', None),
        # the arm, and the palm behind the ball
        path(d('M', (27, 124), 'L', (30, 98), 'C', (18, 92), (13, 80), (15, 68), 'L', (71, 68), 'C', (73, 82), (67, 92), (57, 98), 'L', (60, 124), 'Z'), skin),
        clipped('b003', ball, [ball] + syrup),
        circle(43, 47, 28.5, 'none'),
        path(d('M', (24, 27), 'C', (28, 22), (33, 20), (38, 20)), line=WHITE, w=2.4),
        # the thumb on the left, three fingers on the right
        path(d('M', (17, 90), 'C', (8, 80), (7, 66), (12, 60), 'C', (16, 56), (21, 60), (20, 66), 'C', (19, 73), (24, 79), (29, 83)), skin),
        path(d('M', (70, 74), 'C', (75, 71), (76, 64), (71, 62.5), 'C', (66, 61.5), (61, 67), (54, 69.5)), skin),
        path(d('M', (67, 83), 'C', (74, 80), (75, 72.5), (70, 71), 'C', (64, 70), (59, 76), (51, 77.5)), skin),
        path(d('M', (62, 91), 'C', (69, 89), (70, 81.5), (65, 80), 'C', (59, 79), (54, 84), (46, 84.5)), skin),
        path(d('M', (31, 98), 'C', (37, 100), (47, 100), (55, 98)), line=dark, w=1.3),
        # a drop on its way down
        path(d('M', (74.5, 82), 'C', (77, 86), (78, 88), (78, 90), 'C', (78, 94.6), (71, 94.6), (71, 90), 'C', (71, 88), (72, 86), (74.5, 82), 'Z'), '#30a46c', w=1.4),
    ]


GECKO = ('M 40 4 C 46 4, 51.5 10, 51.5 17.5 C 51.5 23, 48 27, 45.5 30 C 49.5 34, 51.5 42, 51.5 50 C 51.5 60, 49 68, 46 74 C 44 79, 43 83, 44 88 '
         'C 45 95, 53.5 98, 53.5 106.5 C 53.5 114, 46 119, 37.5 116 C 43.5 115, 47.5 111, 46.5 106.5 C 45.5 99.5, 36.5 96.5, 35.5 88 C 35 83, 35.5 79, 34 74 '
         'C 31 68, 28.5 60, 28.5 50 C 28.5 42, 30.5 34, 34.5 30 C 32 27, 28.5 23, 28.5 17.5 C 28.5 10, 34 4, 40 4 Z')


def house_gecko():
    skin, spot = '#dcc79c', '#b0925c'
    legs = ('M48 40 L59 36 L64.5 27', 'M32 40 L21 36 L15.5 27', 'M46 68 L57.5 67 L63 76', 'M34 68 L22.5 67 L17 76')
    toes = ((61, 23.5), (65.5, 22.5), (69, 25.5), (68.5, 30), (19, 23.5), (14.5, 22.5), (11, 25.5), (11.5, 30),
            (59.5, 79), (64, 80.5), (67.5, 78), (67.5, 73.5), (20.5, 79), (16, 80.5), (12.5, 78), (12.5, 73.5))

    def body(colour, more):
        # the gecko of the workbook (typeset/art/cicak.svg): once in ink and a little wider, then in the colour of its skin
        return [path(l, line=colour, w=4.4 + more) for l in legs] + [circle(x, y, 2.5 + more / 2, colour, None) for x, y in toes] + [path(GECKO, colour, colour, max(more, 0.1))]
    gecko = body(INK, 3.6) + body(skin, 0) + [
        *[circle(x, y, r, spot, None) for x, y, r in ((36, 38, 2), (44, 43, 2.3), (36, 50, 2.5), (44.5, 56, 2.2), (37, 63, 2.1), (43, 69, 1.8), (39.5, 77, 1.6), (40, 28, 1.7))],
        circle(32.4, 14.6, 4.4, INK, None), circle(47.6, 14.6, 4.4, INK, None), circle(32.4, 14.3, 2.9, '#ffd24a', None), circle(47.6, 14.3, 2.9, '#ffd24a', None),
        box(31.7, 12, 1.4, 4.6, INK, None, r=0.7), box(46.9, 12, 1.4, 4.6, INK, None, r=0.7)]
    moth = [path(d('M', (0, 0), 'C', (-3, -9), (-11, -9), (-11, -3), 'C', (-11, 2), (-5, 4), (0, 1), 'Z'), WHITE, w=1.5), path(d('M', (0, 0), 'C', (3, -9), (11, -9), (11, -3), 'C', (11, 2), (5, 4), (0, 1), 'Z'), WHITE, w=1.5),
            path(d('M', (0, -3), 'L', (0, 5)), w=2.6), path(d('M', (0, -3), 'L', (-3, -7)), w=1.1), path(d('M', (0, -3), 'L', (3, -7)), w=1.1)]
    return [
        box(0, 0, 82, 122, '#ddf5e8', None),
        # bricks, here and there
        *[path(d('M', (x, y), 'L', (x + w, y)), line='#b5dfc8', w=1.5) for x, y, w in ((4, 30, 14), (60, 66, 16), (6, 104, 18), (50, 112, 20), (2, 78, 9), (68, 96, 12))],
        group(gecko, transform='translate(7.5 13) rotate(24 36 46) scale(0.74)'),
        group(moth, transform='translate(67 16) rotate(24)'),
    ]


def feather(tip_x, tip_y, x, y, wide, colour, dark):
    """A feather from its foot (x, y) to its tip, with a shaft and two cuts in its edge."""
    dx, dy = tip_x - x, tip_y - y
    long = math.hypot(dx, dy)
    ux, uy = dx / long, dy / long
    at = lambda along, side: (x + ux * along * long - uy * side * wide, y + uy * along * long + ux * side * wide)
    edge = d('M', at(0.16, 0), 'C', at(0.3, 0.9), at(0.5, 1.05), at(0.62, 0.95), 'L', at(0.58, 0.5), 'L', at(0.7, 0.86), 'C', at(0.84, 0.7), at(0.95, 0.35), at(1, 0),
             'C', at(0.95, -0.4), at(0.84, -0.8), at(0.74, -0.95), 'L', at(0.68, -0.5), 'L', at(0.64, -1), 'C', at(0.5, -1.05), at(0.3, -0.9), at(0.16, 0), 'Z')
    return [path(edge, colour), path(d('M', at(0, 0), 'L', at(0.9, 0)), line=dark, w=1.5)]


def chapteh():
    toy = [
        *feather(13, 36, 39, 84, 8, '#e0468f', INK),
        *feather(72, 30, 44, 84, 8, '#30a46c', INK),
        *feather(33, 14, 40.5, 84, 8.5, '#2f86e0', INK),
        *feather(53, 12, 42.5, 84, 8.5, '#e5484d', INK),
        # the sole: a short tube on three rounds of rubber
        box(36.5, 76, 10, 9, '#55555f', r=1.5),
        box(28, 84, 27, 4.6, '#c98d5f', r=2.3), box(26, 88.2, 31, 4.6, '#8f897a', r=2.3), box(28, 92.4, 27, 4.6, '#c98d5f', r=2.3),
    ]
    up = [path(d('M', a, 'C', b, c, e), line='#955c05', w=1.8) for a, b, c, e in (
        ((20, 80), (18.6, 85), (20.4, 90), (25, 94)), ((65, 80), (66.4, 85), (64.6, 90), (60, 94)),
        ((12.5, 82), (11.4, 89.5), (14.6, 96.5), (21, 101)), ((72.5, 82), (73.6, 89.5), (70.4, 96.5), (64, 101)))]
    return [box(0, 0, 82, 122, '#fdf0d5', None), group(toy, transform='translate(5 1.5) scale(0.87)'), *up]


def dragon():
    tile, dice = 4.6, Dice(50)
    tones = ('#f0703a', '#e85d2a', '#f58a4e', '#ea6531')
    # the head and the neck in one outline: it looks to the right, with its mouth open
    head = [(25, 91), (25, 58), (31, 45), (28.5, 32), (36, 23), (50, 19), (63, 24), (75, 35), (75, 42.5), (57.5, 42.5), (55.6, 48), (69, 50), (69, 57.4), (52, 61), (50.4, 91)]
    shape = poly(head, '#f0703a', None)
    tiles = [box(x * tile, y * tile, tile, tile, tones[dice.roll(4)], '#ffe3cf', 0.5) for y in range(3, 21) for x in range(4, 18)]
    slide = d('M', (38, 64), 'C', (48, 69), (52, 86), (67, 95))
    hoops = [(colour, d('M', (x - r, 92), 'L', (x - r, y), 'A', (r, r), '0 0 1', (x + r, y), 'L', (x + r, 92))) for colour, x, y, r in (('#30a46c', 4.5, 86, 7), ('#ffc42e', 10.5, 83, 9.5), ('#e5484d', 17.5, 79, 13))]
    return [
        box(0, 0, 82, 122, '#e2effc', None),
        # a block far away
        box(58, 62, 30, 32, '#c8ddf3', None), *[box(62 + 6 * i, 67 + 7 * j, 3.4, 3.4, '#e2effc', None) for j in range(3) for i in range(4)],
        path(d('M', (-2, 91), 'C', (20, 88), (60, 89.6), (84, 91), 'L', (84, 124), 'L', (-2, 124), 'Z'), '#f3d9a4'),
        # the back: hoops to climb through
        *[x for colour, line in hoops for x in (path(line, line=INK, w=6.2), path(line, line=colour, w=3.2))],
        clipped('d019', shape, [shape] + tiles),
        poly(head, 'none', w=1.9),
        # the crest, the teeth and the eye
        poly([(28.5, 32), (17, 29), (25, 23.6), (18, 17.6), (36, 23)], '#12a594'),
        poly([(60, 42.5), (62.5, 47.2), (65, 42.5)], WHITE, w=1.2), poly([(67, 42.5), (69.5, 47.2), (72, 42.5)], WHITE, w=1.2), poly([(60.4, 48.8), (62.6, 45), (64.8, 49.4)], WHITE, w=1.2),
        circle(49, 33, 6.6, WHITE), circle(50.6, 33, 3.1, INK, None), circle(51.7, 31.8, 1, WHITE, None),
        # the slide from its neck down to the sand
        path(slide, line=INK, w=11.4), path(slide, line='#ffc42e', w=8.2), path(slide, line='#fdf0d5', w=3.4),
        *[circle(x, y, 0.9, '#c9a35c', None) for x, y in ((8, 97), (20, 96), (33, 95.6), (44, 98.6), (77, 96.6), (18, 108), (30, 104), (42, 112), (54, 108), (74, 109), (36, 117), (66, 116), (12, 116))],
    ]


def bag(x, y, s, angle, light, dark, print_on):
    """One of the five stones: a small bag of cloth with three corners, filled with seeds. print_on draws its cloth."""
    left = [(-11, 9), (0, -10.5), (3.5, 10.5)]
    right = [(0, -10.5), (12, 6.5), (3.5, 10.5)]
    soft = d('M', (-10, 9.3), 'Q', (-12.4, 9), (-11, 6.6), 'L', (-1.4, -9.4), 'Q', (0, -11.6), (1.6, -9.4), 'L', (11.6, 4.8), 'Q', (12.8, 6.8), (10.6, 7.6), 'L', (4.6, 10.3), 'Q', (3.4, 10.8), (2, 10.6), 'Z')
    return group([path(soft, light, None), poly(right, dark, None), *print_on, path(soft, 'none', w=1.7 / s * 1), path(d('M', (0.2, -10), 'L', (3.5, 10.4)), w=1.2 / s), path(d('M', (-1.9, -6), 'L', (1.4, 8.4)), line=WHITE, w=0.9 / s, stroke_dasharray='1.6 1.5')],
                 transform=f'translate({num(x)} {num(y)}) rotate({num(angle)}) scale({num(s)})')


def five_stones():
    dots = lambda c: [circle(x, y, 1.15, c, None) for x, y in ((-5, 5), (-1, 0.5), (-2.5, 6.8), (-4, 0.8), (6, 1.5), (7.5, 5.5))]
    bars = lambda c: [path(d('M', (-7.6, 3.2), 'L', (1.6, 3.9)), line=c, w=1.3), path(d('M', (-4.6, -1.6), 'L', (0.8, -1.2)), line=c, w=1.3), path(d('M', (-9.8, 7), 'L', (2.4, 7.8)), line=c, w=1.3)]
    checks = lambda c: bars(c) + [path(d('M', (-5, 8.4), 'L', (-3, -3.6)), line=c, w=1.1), path(d('M', (-0.8, 9), 'L', (-0.6, -5)), line=c, w=1.1)]
    return [
        box(0, 0, 82, 122, '#fdf0d5', None),
        path(d('M', (-2, 62), 'L', (84, 62), 'L', (84, 124), 'L', (-2, 124), 'Z'), '#f6dfae', None),
        # one is in the air, and comes down where four lie
        path(d('M', (19, 42), 'C', (20, 29), (28, 21), (37, 19)), line='#955c05', w=1.6, stroke_dasharray='3.4 3.6'),
        path(d('M', (66, 33), 'C', (70, 39), (71.5, 47), (71, 56)), line='#955c05', w=1.6, stroke_dasharray='3.4 3.6'),
        bag(52, 26, 1.22, 14, '#e5484d', '#b3282d', dots(WHITE)),
        bag(20, 60, 1.14, -10, '#2f86e0', '#1f5fa8', bars('#cfe4fb')),
        bag(56, 62, 1.14, 8, '#30a46c', '#1c7a4c', checks('#c9efda')),
        bag(33, 84, 1.18, 4, '#ffc42e', '#d99606', dots('#b3282d')),
        bag(63, 86, 1.1, -12, '#8e4ec6', '#6c38a0', bars('#e7d6f7')),
    ]


def dumpling(x, y, s, angle, knot=True):
    leaf, dark, vein = '#86a84a', '#64832f', '#4b6522'
    left = d('M', (-25, 21), 'C', (-28, 20), (-28.5, 17), (-26.5, 14), 'L', (-4, -21), 'C', (-2, -24.4), (2, -24.4), (3.6, -21), 'L', (9, 25), 'C', (8.6, 27), (6, 27.6), (4, 27), 'Z')
    right = d('M', (3.6, -21), 'L', (26, 10), 'C', (28, 13), (27, 16), (24, 17.6), 'L', (9, 25), 'Z')
    veins = [path(d('M', a, 'L', b), line=vein, w=1 / s) for a, b in (((-19, 21.5), (-1.5, -14)), ((-11.5, 23.4), (0.2, -9)), ((-3.5, 25), (2, -4)), ((12.5, 20.6), (6.6, -9.5)), ((17.5, 18), (9.4, -7)), ((22.4, 15.4), (12.6, -4.4)))]
    string = [x for data in (d('M', (-17.5, 1.5), 'C', (-10, 7), (-2, 8.6), (6.4, 6.4), 'C', (12, 5), (17, 2.4), (20.6, -0.6)), d('M', (-21.5, 8.2), 'C', (-12, 14.4), (-2, 16), (7.6, 13.4), 'C', (14, 11.6), (20, 8.4), (24.6, 5.2)))
              for x in (path(data, line=INK, w=4.3 / s), path(data, line='#f2e3bd', w=2.1 / s))]
    return group([path(left, leaf, w=1.7 / s), path(right, dark, w=1.7 / s), *veins, *string], transform=f'translate({num(x)} {num(y)}) rotate({num(angle)}) scale({num(s)})')


def rice_dumpling():
    cord = lambda data: [path(data, line=INK, w=4.3), path(data, line='#f2e3bd', w=2.1)]
    return [
        box(0, 0, 82, 122, '#fde8e8', None),
        # a pole, and two that hang from it
        *cord(d('M', (58, 9), 'C', (59, 22), (61, 32), (61, 43))), *cord(d('M', (40, 9), 'C', (39, 20), (34, 30), (33, 42))),
        box(-3, 5, 88, 6.4, '#c98d5f', r=3.2), *[path(d('M', (x, 5.6), 'L', (x, 10.8)), w=1.2) for x in (34, 70)],
        dumpling(60, 62, 0.72, 9),
        dumpling(34, 69, 1.16, -3),
        # the loop of the knot
        path(d('M', (33, 44), 'C', (24, 34), (20, 42), (32, 46), 'C', (43, 50), (48, 40), (35, 44)), line=INK, w=4.3), path(d('M', (33, 44), 'C', (24, 34), (20, 42), (32, 46), 'C', (43, 50), (48, 40), (35, 44)), line='#f2e3bd', w=2.1),
        path(d('M', (12, 112), 'C', (30, 108), (52, 108), (70, 112)), line='#f3b9b9', w=3),
    ]


DIGIT = {  # single strokes in a box of 5 x 8
    '1': d('M', (0.8, 1.8), 'L', (3, 0), 'L', (3, 8)),
    '5': d('M', (4.6, 0), 'L', (0.9, 0), 'L', (0.6, 3.5), 'C', (2.6, 2.4), (4.9, 3.2), (4.9, 5.4), 'C', (4.9, 7.8), (2, 8.9), (0.2, 7.2)),
    '9': d('M', (4.8, 2.6), 'C', (4.8, -0.9), (0.2, -0.9), (0.2, 2.6), 'C', (0.2, 5.6), (4.4, 5.6), (4.8, 2.6), 'C', (5, 5), (4, 7.4), (1.6, 8)),
}


def digit(c, x, y, s, colour, w=1.5):
    return group([path(DIGIT[c], line=colour, w=w)], transform=f'translate({num(x)} {num(y)}) scale({num(s)})')


def lift():
    steel, dark = '#d4d8de', '#aab1bb'
    return [
        box(0, 0, 82, 122, '#e2effc', None),
        box(-2, 101, 86, 24, '#c9c2b2'),
        *[path(d('M', (x, 101), 'L', (x - 8, 124)), line='#a79f8d', w=1.2) for x in (16, 38, 60, 80)],
        # the sign above the doors: the floors at which it stops. It is at the middle one
        box(12, 20, 46, 15.5, INK, r=2),
        digit('1', 17.5, 23.6, 1.02, '#8f97a3'), box(28.5, 22, 13, 11.5, '#ffd24a', None, r=1.5), digit('5', 32.4, 23.6, 1.02, INK), digit('9', 47, 23.6, 1.02, '#8f97a3'),
        # the frame, the doors with their narrow panes, and the gap between them
        box(10, 40, 50, 61, '#8f897a'),
        box(14, 44, 20, 57, steel), box(36, 44, 20, 57, steel),
        box(34, 44, 2, 57, '#ffd24a', INK, 1),
        box(21, 54, 6, 20, '#2f6f9f', lw=1.3, r=1), box(43, 54, 6, 20, '#2f6f9f', lw=1.3, r=1),
        path(d('M', (22.8, 62), 'L', (25.4, 57)), line='#cfe4fb', w=1.1), path(d('M', (44.8, 62), 'L', (47.4, 57)), line='#cfe4fb', w=1.1),
        path(d('M', (17, 50), 'L', (17, 95)), line=dark, w=1.2), path(d('M', (53, 50), 'L', (53, 95)), line=dark, w=1.2),
        # the two buttons
        box(65, 60, 12, 22, WHITE, r=1.6), circle(71, 66.2, 3.6, '#ffd24a', w=1.2), circle(71, 75.8, 3.6, WHITE, w=1.2),
        poly([(69.3, 67.3), (71, 64.4), (72.7, 67.3)], INK, None), poly([(69.3, 74.7), (71, 77.6), (72.7, 74.7)], INK, None),
    ]


def myna():
    body, wing, head = '#4a4d59', '#34363f', '#26272e'
    return [
        box(0, 0, 82, 122, '#ddf5e8', None),
        # the edge of a table, with crumbs
        box(-2, 97, 86, 28, '#c98d5f'), path(d('M', (-2, 103), 'L', (84, 103)), line='#a86f45', w=1.3),
        *[circle(x, y, 1, '#f5c969', INK, 0.8) for x, y in ((62, 95.4), (68, 95.8), (14, 95.6))],
        # the tail with its white end
        path(d('M', (20, 66), 'L', (3, 87), 'L', (11, 92), 'L', (27, 74), 'Z'), head), path(d('M', (3, 87), 'L', (11, 92), 'L', (14, 88.4), 'L', (6.2, 83.2), 'Z'), WHITE, w=1.3),
        # the legs
        *[path(d('M', (x, 76), 'L', (x + 1, 95), 'L', (x + 7, 95.4)), line=INK, w=4.4) for x in (31, 40)], *[path(d('M', (x + 1, 95), 'L', (x - 3.6, 95.4)), line=INK, w=4) for x in (31, 40)],
        *[path(d('M', (x, 76), 'L', (x + 1, 95), 'L', (x + 7, 95.4)), line='#f2a516', w=2) for x in (31, 40)], *[path(d('M', (x + 1, 95), 'L', (x - 3.6, 95.4)), line='#f2a516', w=1.8) for x in (31, 40)],
        # the body, and the white under the tail
        path(d('M', (17, 69), 'C', (15, 57), (24, 42), (38, 37), 'L', (56, 42), 'C', (61, 56), (56, 76), (40, 80), 'C', (30, 82), (19, 79), (17, 69), 'Z'), body),
        path(d('M', (18.4, 73), 'C', (22, 80), (30, 82), (36, 80.8), 'C', (31, 76), (25, 73), (18.4, 73), 'Z'), WHITE, w=1.3),
        # the head, the tuft over the bill and the bill
        path(d('M', (36, 40), 'C', (33, 28), (40, 18), (50, 18), 'C', (59, 18), (64, 25), (63, 33), 'C', (62, 42), (54, 47), (46, 46), 'C', (41, 45.6), (37, 44), (36, 40), 'Z'), head),
        path(d('M', (52, 20), 'C', (54, 14), (58, 11), (62, 11), 'C', (60, 14), (62, 16), (65, 16), 'C', (62, 18), (61.4, 21), (61.6, 24), 'Z'), head),
        poly([(61.6, 26.4), (76, 32.4), (62.6, 34.6)], '#f2a516'), path(d('M', (62.4, 31), 'L', (74, 32.4)), w=1.1),
        circle(53.4, 27.6, 3.1, '#ffe08a', INK, 1.2), circle(54.1, 27.6, 1.4, INK, None),
        # the wing with its white patch
        path(d('M', (20, 66), 'C', (20, 54), (31, 46), (42, 49), 'C', (47, 56), (43, 68), (30, 71), 'C', (25, 72), (21, 70), (20, 66), 'Z'), wing),
        path(d('M', (29, 70.6), 'C', (34, 66.6), (39, 64.8), (43, 65), 'C', (40, 69), (35, 70.6), (29, 70.6), 'Z'), WHITE, w=1.2),
        path(d('M', (25, 61), 'C', (30, 57), (35, 56), (41, 57)), line='#6b6f7d', w=1.2),
        # the chip: a thin slice with ridges, a little bent
        path(d('M', (64.6, 34), 'C', (67.6, 30.4), (76.4, 31.6), (77.4, 37.6), 'C', (78.4, 44.6), (72.6, 49.8), (67.6, 47.4), 'C', (62, 44.6), (60.4, 38.6), (64.6, 34), 'Z'), '#ffd766'),
        *[path(d('M', a, 'Q', b, c), line='#d99606', w=1.2) for a, b, c in (((66, 37.6), (69.6, 34.4), (73.6, 35)), ((65, 41.8), (69.6, 37.8), (75.2, 38.6)), ((67.6, 45), (71, 41.6), (75, 42.4)))],
        path(d('M', (62.4, 31), 'L', (74, 32.4), 'L', (68, 33.8), 'L', (62.6, 34.6), 'Z'), '#f2a516', w=1.2),
    ]


PICTURES = {'003': ice_ball, '007': house_gecko, '012': chapteh, '019': dragon, '023': five_stones, '028': rice_dumpling, '034': lift, '041': myna}


# ---------- the borders, on a card of 50 x 70 ----------
BAND = 4.7                                                  # how wide a border is
LEFT, TOP, RIGHT, BOTTOM = BAND / 2, BAND / 2, 50 - BAND / 2, 70 - BAND / 2


def round_the_edge(across, down):
    """Points along the middle of the border, clockwise from the top left: (x, y, the way it goes, is it a corner)."""
    w, h = RIGHT - LEFT, BOTTOM - TOP
    out = [(LEFT + w * i / across, TOP, 0) for i in range(across)] + [(RIGHT, TOP + h * i / down, 90) for i in range(down)]
    out += [(RIGHT - w * i / across, BOTTOM, 180) for i in range(across)] + [(LEFT, BOTTOM - h * i / down, 270) for i in range(down)]
    corners = {0, across, across + down, 2 * across + down}
    return [(x, y, way, i in corners) for i, (x, y, way) in enumerate(out)]


def outward(x, y, way, corner, by):
    """A step of `by` away from the middle of the card. At a corner it goes along both sides."""
    a = math.radians(way)
    ox, oy = math.sin(a), -math.cos(a)
    if corner:
        b = math.radians(way - 90)
        ox, oy = ox + math.sin(b), oy - math.cos(b)
    return x + ox * by, y + oy * by


def leaves(main, dark):
    out = []
    for i, (x, y, way, corner) in enumerate(round_the_edge(12, 17)):
        side = 1 if i % 2 else -1
        out.append(group([path(d('M', (-1.75, 0), 'C', (-0.9, -1.25), (0.9, -1.2), (2, 0), 'C', (0.9, 1.2), (-0.9, 1.25), (-1.75, 0), 'Z'), main if i % 2 else dark, None)],
                         transform=f'translate({num(x)} {num(y)}) rotate({num(way + (45 if corner else 34 * side))})'))
    return out


def dots(main, dark):
    return [circle(x, y, 1.12, main, None) for x, y, way, corner in round_the_edge(13, 19)]


def zigzags(main, dark):
    line = [outward(x, y, way, corner, -1.05 if i % 2 == 0 else 1.05) for i, (x, y, way, corner) in enumerate(round_the_edge(26, 38))]
    data = d('M', *[p for q in line for p in ('L', q)][1:], 'Z')
    return [path(data, line=INK, w=1.95), path(data, line=main, w=1.15)]


def waves(main, dark):
    line = [outward(x, y, way, corner, -0.85 if i % 2 == 0 else 0.85) for i, (x, y, way, corner) in enumerate(round_the_edge(22, 32))]
    n = len(line)
    parts = ['M', line[0]]
    for i in range(n):                                      # a smooth line through all the points
        a, b, c, e = (line[(i + k) % n] for k in (-1, 0, 1, 2))
        parts += ['C', (b[0] + (c[0] - a[0]) / 6 * 1.15, b[1] + (c[1] - a[1]) / 6 * 1.15), (c[0] - (e[0] - b[0]) / 6 * 1.15, c[1] - (e[1] - b[1]) / 6 * 1.15), c]
    return [path(d(*parts, 'Z'), line=main, w=1.15)]


PATTERN = {'green leaves': leaves, 'red dots': dots, 'yellow zigzags': zigzags, 'blue waves': waves}


def frame(series):
    """The paper of the card with its border. The middle is left open."""
    main, dark, tint = SERIES[series]
    open_middle = d('M', (3, 0.6), 'L', (47, 0.6), 'Q', (49.4, 0.6), (49.4, 3), 'L', (49.4, 67), 'Q', (49.4, 69.4), (47, 69.4), 'L', (3, 69.4), 'Q', (0.6, 69.4), (0.6, 67), 'L', (0.6, 3), 'Q', (0.6, 0.6), (3, 0.6), 'Z',
                    'M', (BAND, BAND), 'L', (BAND, 70 - BAND), 'L', (50 - BAND, 70 - BAND), 'L', (50 - BAND, BAND), 'Z')
    return [path(open_middle, WHITE, None, fill_rule='evenodd'), *PATTERN[BORDER[series]](main, dark),
            box(0.6, 0.6, 48.8, 68.8, 'none', lw=0.8, r=2.6), box(BAND, BAND, 50 - 2 * BAND, 70 - 2 * BAND, 'none', lw=0.7)]


# ---------- the whole card ----------
def letters(text, font, size, x, y, colour, middle=False):
    """A line of text as outlines, its left end (or its middle) at x, standing on the line y."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont
    f = TTFont(books / 'typeset' / 'fonts' / 'ttf' / font)
    s = size / f['head'].unitsPerEm
    glyphs, cmap = f.getGlyphSet(), f.getBestCmap()
    names = [cmap[ord(c)] for c in text]
    wide = sum(glyphs[g].width for g in names) * s
    at, pen = x - (wide / 2 if middle else 0), SVGPathPen(glyphs, ntos=num)
    for g in names:
        glyphs[g].draw(TransformPen(pen, (s, 0, 0, -s, at, y)))
        at += glyphs[g].width * s
    return tag('path', d=pen.getCommands(), fill=colour), wide


def title_lines(title):
    """One line, smaller when the title is long, or two of about the same length. typeset/cards.typ has the same rule."""
    words = title.split()
    if len(title) <= 13:
        return [title], 5.6
    if len(title) <= 18:
        return [title], 4.7
    cut = min(range(1, len(words)), key=lambda i: max(len(' '.join(words[:i])), len(' '.join(words[i:]))))
    return [' '.join(words[:cut]), ' '.join(words[cut:])], 4.7


def face(card):
    lines, size = title_lines(card['title'])
    tint = SERIES[card['series']][2]
    strip = 54.3                                            # where the field of the title begins
    words = [letters(t, 'FiraSansCondensed-SemiBold.ttf', size, 25, ((61.75 if size > 5 else 61.45) if len(lines) == 1 else 58.75 + 4.55 * i), INK, middle=True)[0] for i, t in enumerate(lines)]
    inside = 50 - 2 * BAND
    return [
        group(['<g transform="scale(%s)">' % num(inside / 82)] + PICTURES[card['card_no']]() + ['</g>'], transform=f'translate({num(BAND)} {num(BAND)})'),
        box(BAND, strip, inside, 70 - BAND - strip, WHITE, lw=0.7), *words,
        *frame(card['series']),
        path(d('M', (BAND, BAND), 'L', (18.1, BAND), 'L', (18.1, 10.6), 'Q', (18.1, 12.4), (16.3, 12.4), 'L', (BAND, 12.4), 'Z'), INK, INK, 0.7),
        letters(card['card_no'], 'FiraSansExtraCondensed-ExtraBold.ttf', 8, 11.4, 11.15, WHITE, middle=True)[0],
    ]


def back():
    """The back of every card: the wall of a block with its windows, the fifty, and a white field for the number of the copy."""
    wall, light, dark = '#0b7468', '#daf4f0', '#085a51'
    windows = [box(6.2 + 6.56 * i, 6.4 + 7.1 * j, 4.8, 4.4, '#12a594' if (i * 2 + j) % 5 else '#ffd24a', '#085a51', 0.5, 0.5) for j in range(8) for i in range(6)]
    return [box(0.6, 0.6, 48.8, 68.8, WHITE, lw=0.8, r=2.6), box(2.6, 2.6, 44.8, 64.8, wall, lw=0.7, r=1.2), *windows,
            circle(25, 27, 14.4, WHITE, w=0.8), circle(25, 27, 12.6, 'none', wall, 0.7),
            letters('50', 'FiraSansExtraCondensed-Black.ttf', 18.6, 25, 31.2, wall, middle=True)[0], letters('YEARS', 'FiraSansCondensed-Bold.ttf', 3.7, 25, 36, wall, middle=True)[0],
            box(10, 50.4, 30, 11.6, WHITE, lw=0.8, r=1.2)]


def files():
    out = {}
    for c in CARDS:
        out[f'card-{c["card_no"]}.svg'] = HEAD % (82, 122) + '\n'.join('  ' + x for x in PICTURES[c['card_no']]()) + '\n</svg>\n'
        out[f'face-{c["card_no"]}.svg'] = HEAD % (50, 70) + '\n'.join('  ' + x for x in face(c)) + '\n</svg>\n'
    for s in BORDER:
        out[f'frame-{s.lower()}.svg'] = HEAD % (50, 70) + '\n'.join('  ' + x for x in frame(s)) + '\n</svg>\n'
    out['card-back.svg'] = HEAD % (50, 70) + '\n'.join('  ' + x for x in back()) + '\n</svg>\n'
    return out


if __name__ == '__main__':
    made = files()
    if '--check' in sys.argv:
        other = [n for n, t in made.items() if not (art / n).exists() or (art / n).read_text(encoding='utf-8') != t]
        print(f'{len(made)} files' + (', all as they should be' if not other else ', not up to date: ' + ', '.join(other)))
        sys.exit(1 if other else 0)
    for n, t in made.items():
        (art / n).write_text(t, encoding='utf-8')
    print(f'{len(CARDS)} pictures, {len(BORDER)} borders and {len(CARDS)} whole cards and their back in typeset/art, {sum(len(t) for t in made.values()) // 1024} KB together')
