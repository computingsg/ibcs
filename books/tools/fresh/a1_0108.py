"""The answers to the fresh questions of flat A1.1.8 (site/fresh/a1-0108.js), worked out again.

Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order
of the blanks (see tools/fresh_answers.py). Caps and ropes are called by code/shout.py, the model of the flat's own pages."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import shout as GAME  # noqa: E402


def called(row):
    """A row of caps in runs. The far team sets out the call, and it must be the same row."""
    text = GAME.call(row)
    assert GAME.set_out(text) == row
    return text


# ---------- question 1 ----------
def scan(spec):
    rows = spec['rows']
    assert len({len(row) for row in rows}) == 1
    ways = {'row by row': ''.join(rows), 'column by column': ''.join(cap for column in zip(*rows) for cap in column)}
    shouts = {way: GAME.shouts(called(row)) for way, row in ways.items()}
    shouts['one by one'] = len(ways['row by row'])
    best = sorted(shouts, key=shouts.get)
    assert shouts[best[0]] < shouts[best[1]], 'one call is the shortest'
    says = {'row by row': 'by rows', 'column by column': 'by columns', 'one by one': 'one by one'}
    return [x for way, row in ways.items() for x in (len(GAME.runs(row)), shouts[way])] + [says[best[0]]]


# ---------- question 2 ----------
def swap(spec):
    caps = list(spec['row'])
    before = called(''.join(caps))
    assert caps[spec['place'] - 1] != spec['to'], 'the gecko brings another cap'
    caps[spec['place'] - 1] = spec['to']
    after = called(''.join(caps))
    return [{'text': [before]}, GAME.shouts(before), {'text': [after]}, GAME.shouts(after)]


# ---------- question 4 ----------
def steps(spec):
    marks, time = spec['hands'], spec['time']
    assert time < len(marks), 'one by one would take too long'
    pairs = GAME.pairs(marks)
    fits = [(size, GAME.rope_call(marks, size)) for size in range(1, 10) if GAME.rope_call(marks, size)['shouts'] <= time]
    size, call = fits[0]                                     # the smallest step that can be called in the time
    assert size in call['steps'] and (size == 1 or size - 1 in call['steps']), 'only one size gives this call'
    assert call['far'] == GAME.far_rope(call['averages'], call['called'])
    return [[str(a) for a, _ in pairs], [str(s) for _, s in pairs], size, call['shouts'], call['off']]


# ---------- question 5 ----------
def far(spec):
    """A rope may be the original when it is called like the far team's rope."""
    def heard(marks):
        call = GAME.rope_call(marks, spec['keep'])
        return call['averages'], call['called']

    averages, called_steps = heard(spec['far'])
    assert GAME.far_rope(averages, called_steps) == spec['far'], 'the far team holds what it has heard'
    answers = [[str(a) for a in averages], [str(x) for step in called_steps for x in step]]
    for rope in spec['ropes']:
        assert rope != spec['far'] and all(0 <= mark <= 9 for mark in rope)
        two = [(a - b) // 2 for a, b in zip(rope[::2], rope[1::2])]
        # a step below 0 would need another sign in the call, so it is never the same call when it is large
        same = not any(s <= -spec['keep'] for s in two) and heard(rope) == (averages, called_steps)
        answers.append('yes' if same else 'no')
    return answers


# ---------- question 6 ----------
def bytes_(spec):
    """Rows of pixels are made, run by run, and their bytes are counted."""
    wide, most = spec['wide'], 256 ** spec['count'] - 1

    def row(runs):
        long = [wide // runs + (i < wide % runs) for i in range(runs)]
        return [i % 2 for i, n in enumerate(long) for _ in range(n)]

    def cost(runs):
        return GAME.cost(row(runs), spec['count'], spec['colour'], most)

    assert len(GAME.runs(row(spec['runs']), most)) == spec['runs']
    plain, packed = cost(spec['runs'])
    even = [runs for runs in range(1, wide + 1) if cost(runs)[0] == cost(runs)[1]]
    assert len(even) == 1
    return [plain, packed, packed * spec['high'], 'gets smaller' if packed < plain else 'gets larger' if packed > plain else 'keeps its size', even[0]]


# ---------- question 7: who uses the file decides ----------
# an eye or an ear takes what is near enough, a processor needs every instruction, and a value is read and believed
USED_BY = {
    'eye': ['a photo of a cake, for the family chat', 'a video of the finals, for the web page of a school', 'a photo of the night sky, for a poster', 'the picture behind the icons of a phone',
            'holiday photos for a digital picture frame', 'a film to watch on a long bus ride', 'the moving background of a game\u2019s menu', 'a photo of a chessboard, for the page of a club'],
    'ear': ['music for the warm-up, played on a loudspeaker', 'a voice message that says \u201cI am late\u201d', 'the sound of rain in an app for better sleep', 'a radio show to listen to on a walk'],
    'processor': ['the program of a parking gate', 'an update for the operating system of a phone', 'an app for a smart watch', 'the source code of a quiz game', 'the program inside a washing machine',
                  'the program that steers a drone', 'the program of a lift', 'a script that prints 300 certificates', 'the JavaScript of a web page', 'the program of a ticket machine',
                  'the software that lets a laptop use a printer', 'the program of a pacemaker'],
    'value': ['the marks of an examination', 'the phone numbers of a clinic\u2019s patients', 'the doses in a hospital\u2019s list of medicines', 'the amounts on a bank statement', 'the departure times of a ferry',
              'a photo of the night sky, to measure how bright a star is', 'the prices in a bakery\u2019s till', 'the birth dates of a school\u2019s students', 'the votes of an election, table by table',
              'the grams of salt in the recipes of a canteen', 'the seat numbers on 2,000 concert tickets', 'the moves of a famous chess game, as text'],
}
NEEDS = {'eye': 'lossy: the change is hard to notice', 'ear': 'lossy: the change is hard to notice', 'processor': 'lossless: or it may not run', 'value': 'lossless: or a wrong value looks right'}


def copy(spec):
    users = {file: user for user, files in USED_BY.items() for file in files}
    assert len(set(spec['files'])) == 4
    answers = [NEEDS[users[file]] for file in spec['files']]
    assert set(answers) == set(NEEDS.values()), 'every answer comes at least once'
    return answers


KINDS = {'A1.1.8/scan': scan, 'A1.1.8/swap': swap, 'A1.1.8/steps': steps, 'A1.1.8/far': far,
         'A1.1.8/bytes': bytes_, 'A1.1.8/copy': copy}
