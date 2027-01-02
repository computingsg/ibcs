"""The three charts, walked by the program of the unit, books/code/flowchart_model.py. Here a chart is a list of lines, and
the notice is a list of twelve days and one of eight times. site/labs/b1-0104.js has both in other words."""
import flowchart_model as model

DAYS = ['Mon'] * 6 + ['Tue'] * 5 + ['Wed']
TIMES = ['9 am'] * 4 + ['2 pm'] * 4
LINES = """
1 end START -> 2
2 io INPUT floor, flat -> 3
3 ask floor ≤ 6 ? -> yes 4, no 5
4 box day ← "Mon" -> 8
5 ask floor ≤ 11 ? -> yes 6, no 7
6 box day ← "Tue" -> 8
7 box day ← "Wed" -> 8
8 ask flat ≤ 4 ? -> yes 9, no 10
9 box time ← "9 am" -> 11
10 box time ← "2 pm" -> 11
11 io OUTPUT day, time -> 12
12 end END -> """
FAULTS = {1: ('7 box day ← "Wed"', '7 box day ← "Tue"'), 2: ('flat ≤ 4', 'flat < 4'), 3: ('"Mon" -> 8', '"Mon" -> 9')}


def chart(number):
    was, now = FAULTS[number]
    assert LINES.count(was) == 1
    boxes, ways = {}, []
    for line in LINES.replace(was, now).strip().split('\n'):
        words, _, out = line.partition(' ->')
        box, kind, text = words.split(' ', 2)
        boxes[box] = [0, 0, kind, text]
        for arrow in filter(None, out.strip().split(', ')):
            *said, to = arrow.split(' ')
            ways.append([box, to, ''.join(said)])
    made = {'n': boxes, 'e': ways}
    model.check(made)
    return made


CHARTS = {number: chart(number) for number in FAULTS}


def run(s):
    walk = model.run(CHARTS[s['chart']], [s['floor'], s['flat']])
    assert walk['ended'] and len(walk['outputs']) == 1
    return {'path': model.path(walk), 'said': walk['outputs'][0], 'due': DAYS[s['floor'] - 1] + ', ' + TIMES[s['flat'] - 1]}
