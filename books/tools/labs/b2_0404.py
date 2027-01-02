"""The pile of calls, by running the printed code. site/labs/b2-0404.js works the numbers out from the size of the tingkat.
Here the listings of the book, code/lunch.py and code/Lunch.java, get the line of the call once, twice or three times. The
Python one runs, and every call is counted when it is made and leaves the pile when it comes back."""
import pathlib

CODE = pathlib.Path(__file__).resolve().parents[2] / 'code'


def longer(name, times):
    lines = (CODE / name).read_text().rstrip('\n').split('\n')
    return [line for line in lines for _ in range(times if line.strip().startswith('lunch(') else 1)]


def run(s):
    made, pile, seen = {}, [], {'tallest': 0, 'lines': 0}

    def say(*parts):
        seen['lines'] += 1

    space = {'print': say}
    listing = longer('lunch.py', s['times'])
    exec('\n'.join(listing) + '\n', space)
    printed = space['lunch']

    def watched(n):                            # the printed function calls this one, because it finds the name in the same place
        made[n] = made.get(n, 0) + 1
        pile.append(n)
        seen['tallest'] = max(seen['tallest'], len(pile))
        printed(n)
        pile.pop()

    space['lunch'] = watched
    watched(s['n'])
    assert not pile and min(made) == 0
    return {'counts': [made[n] for n in range(s['n'], -1, -1)], 'calls': sum(made.values()), 'pile': seen['tallest'],
            'lines': seen['lines'], 'py': listing, 'jv': longer('Lunch.java', s['times'])}
