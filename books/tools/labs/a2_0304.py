"""The letter from the Fern to the Mural, handed on with the lists of the book's own program, code/six_tables.py. It works
them out with a queue, nearest table first. site/labs/a2-0304.js walks every way instead and keeps the shortest."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'code'))
import six_tables as tables  # noqa: E402

START, GOAL = 'Fern', 'Mural'
WAYS = list(tables.WAYS)
USUAL = tables.best_list(tables.WAYS, START)[GOAL][1]


def run(s):
    closed = [way for way, shut in zip(WAYS, s['cut']) if shut]

    def news(table):                            # the closed ways that stand in this table's new list
        return {'none': [], 'ends': [way for way in closed if table in way], 'all': closed}[s['who']]

    lists = {t: tables.best_list(tables.without(tables.WAYS, *news(t)), t) for t in tables.tables(tables.WAYS)}
    fresh = {t: s['who'] == 'all' or bool(news(t)) for t in lists}
    open_now = tables.without(tables.WAYS, *closed)
    way, steps, minutes, end = [START], [], 0, ''
    while not end:
        here = way[-1]
        to = lists[here].get(GOAL, (None,))[0]
        if to is None or to not in tables.near(open_now, here):
            steps.append({'at': here, 'fresh': fresh[here], 'to': to or '', 'min': 0 if to else minutes})
            end = 'stuck'
            break
        minutes += tables.near(open_now, here)[to]
        steps.append({'at': here, 'fresh': fresh[here], 'to': to, 'min': minutes})
        end = 'loop' if to in way else ('usual' if minutes == USUAL else 'late') if to == GOAL else ''
        way.append(to)
    return {'end': end, 'way': way, 'steps': steps, 'min': minutes if end in ('usual', 'late') else 0}
