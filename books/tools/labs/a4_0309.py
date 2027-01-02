"""The window that slides, with the program of the unit, books/code/window_of_nine.py. It lays the window on one place after
the other and adds up what lies under it. site/labs/a4-0309.js goes the other way round, from each black dot to the places
that it counts for."""
import window_of_nine as w

WINDOWS = {'up': [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]], 'down': [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]]}


def run(s):
    picture = [s['pic'][r * 7:r * 7 + 7] for r in range(5)]
    window = WINDOWS[s['win']]
    sheet = w.feature_map(picture, window)
    most = max(map(max, sheet))
    where = [[r, c] for r, row in enumerate(sheet) for c, v in enumerate(row) if v == most]
    top, left = where[0]
    line = [picture[top + i][left + j] for i in range(3) for j in range(3) if window[i][j] == 2]
    beside = [picture[top + i][left + j] for i in range(3) for j in range(3) if window[i][j] == -1]
    return {'map': sheet, 'most': most, 'where': where, 'dots': sum(s['pic']), 'on': sum(line), 'beside': sum(beside)}
