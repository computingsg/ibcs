# A window with nine numbers that runs over a small picture of a sound. Used by flat A4.3.9.
#
#   python3 books/code/window_of_nine.py
#
# A picture is a list of rows of 0 (a white dot) and 1 (a black dot). Time runs to the right, pitch goes up. A knock is over
# in a moment and has low and high pitches at once: a column of black dots. A hum stays on one pitch and goes on: a row of them.
# The pictures were made for the book and not measured.
UPRIGHT = [[-1, 2, -1]] * 3
LEVEL = [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]]


def picture(rows, columns=None, knocks=(), hums=(), white=()):
    """A picture of rows by columns. knocks: black columns, hums: black rows, white: dots that stay white. All counted from 1."""
    wide = columns or rows
    return [[0 if (r, c) in white else int(c in knocks or r in hums) for c in range(1, wide + 1)] for r in range(1, rows + 1)]


def places(dots, window, step=1):
    """In how many places does a window lie, in one direction?"""
    return (dots - window) // step + 1


def feature_map(pic, window, step=1):
    """Lay the window over the picture, multiply each dot by the number on it, add up, write down, and move on by a step."""
    high, wide = len(window), len(window[0])
    return [[sum(pic[r + i][c + j] * window[i][j] for i in range(high) for j in range(wide))
             for c in range(0, len(pic[0]) - wide + 1, step)]
            for r in range(0, len(pic) - high + 1, step)]


def relu(sheet):
    """Every number below 0 becomes 0."""
    return [[max(0, x) for x in row] for row in sheet]


def max_pool(sheet, size=2):
    """Cut the sheet into squares and keep the largest number of each."""
    return [[max(sheet[r + i][c + j] for i in range(size) for j in range(size))
             for c in range(0, len(sheet[0]) - size + 1, size)]
            for r in range(0, len(sheet) - size + 1, size)]


def on_its_side(pic):
    """Rows become columns, and columns become rows."""
    return [list(row) for row in zip(*pic)]


def with_a_border(pic, by=1):
    """A frame of white dots all round."""
    wide = len(pic[0]) + 2 * by
    return [[0] * wide for _ in range(by)] + [[0] * by + row + [0] * by for row in pic] + [[0] * wide for _ in range(by)]


if __name__ == '__main__':
    knock = picture(5, knocks=(3,))
    print('a knock:')
    for row in knock:
        print('  ', *('#' if dot else '.' for dot in row))
    print('the upright window over it:')
    for row in feature_map(knock, UPRIGHT):
        print('  ', row)
    print('after ReLU:')
    for row in relu(feature_map(knock, UPRIGHT)):
        print('  ', row)
