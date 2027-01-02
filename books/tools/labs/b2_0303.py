"""One more wafer? site/labs/b2-0303.js divides. Here Python runs the program of the page, code/letters.py, with the
bowl, the ladle and the test of the setting, and writes the bowl down each time the test is asked."""
import pathlib

PROGRAM = (pathlib.Path(__file__).resolve().parents[2] / 'code' / 'letters.py').read_text(encoding='utf8')
TESTS = {'enough': 'batter >= ladle', 'more': 'batter > ladle', 'any': 'batter > 0', 'not': 'batter != 0'}
for line in ('batter = 90\n', 'while batter >= 20:\n', 'batter = batter - 20\n', 'print(made, batter)\n'):
    assert line in PROGRAM, line


class NoEnd(Exception):
    pass


def run(s):
    bowl, ladle, film, printed = s['bowl'], s['ladle'], [], []

    def asked(batter, answer):
        if batter < -2 * ladle:          # far below an empty bowl: nothing can stop this loop any more
            raise NoEnd
        film.append([batter, answer])
        return answer

    text = PROGRAM.replace('batter = 90', 'batter = ' + str(bowl)).replace('batter - 20', 'batter - ladle')
    text = text.replace('while batter >= 20:', 'while asked(batter, ' + TESTS[s['test']] + '):')
    try:
        exec(text, {'asked': asked, 'ladle': ladle, 'print': lambda *x: printed.extend(x)})
    except NoEnd:
        pass
    made, left = printed or (None, None)
    enough = len(range(ladle, bowl + 1, ladle))          # the full ladles in the bowl, counted one by one
    count = 'never' if made is None else {0: 'right', 1: 'more', -1: 'fewer'}[made - enough]
    return {'enough': enough, 'film': film, 'made': made, 'left': left, 'count': count}
