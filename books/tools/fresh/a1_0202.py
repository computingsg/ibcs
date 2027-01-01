"""The answers to the fresh questions of unit A1.2.2, worked out again with code/desks.py, the model of a row of hands and
the four desks that read it. The script finds most of its answers by a formula. Here a byte goes to the desks, a label
is turned into a number and printed again, a mosaic is laid and its letter is read from its strokes, a name is really
encoded and cut, and what just fits is found by trying one number after the other.
Nothing here reads the script. Each function gets the spec of a question and returns what each blank holds, in the order of
the blanks (see tools/fresh_answers.py)."""
import sys

import printed

sys.path.insert(0, str(printed.books / 'code'))
import desks as DESK


def only(found):
    found = list(found)
    assert len(found) == 1, found
    return found[0]


def last(things):
    """The last of some things that are tried one after the other, and at least one of them."""
    things = list(things)
    assert things
    return things[-1]


def dots(spec):
    first = spec['first']
    second = only(r for r in map(DESK.row, range(256)) if DESK.at_letter_desk(r) == spec['letter'])
    loud = [DESK.at_loudness_desk(r) for r in (first, second)]
    assert loud[0] != loud[1]
    black = [DESK.at_picture_desk(r)[0].count('1') for r in (first, second)]
    character = DESK.at_letter_desk(first)
    assert character.isupper()
    return [DESK.at_number_desk(first), {'text': [character], 'exact': True}, black[0], {'text': [second]}, black[1], 'the first byte' if loud[0] > loud[1] else 'the second byte']


def zeros(spec):
    label, number = spec['label'], int(spec['label'])
    size = 1
    while number.bit_length() > 8 * size:
        size += 1
    again = f'{number:d}'
    twin = only(x for x in spec['labels'] if int(x) == number)
    assert twin != label
    return [len(label.encode('ascii')), size, {'text': [again]}, len(label) - len(again), twin]


STROKES = {'def': 'L', 'bcdef': 'U', 'bcefg': 'H', 'adef': 'C', 'adefg': 'E', 'aefg': 'F', 'abefg': 'P'}


def letter(rows):
    """The capital letter that a mosaic shows, read from its strokes, or None. A stroke is there only if all its tiles are black."""
    high, wide = len(rows), len(rows[0])
    mid = (high - 1) // 2
    left, right = [r[0] for r in rows], [r[-1] for r in rows]
    strokes = {'a': rows[0], 'g': rows[mid], 'd': rows[-1], 'f': left[:mid + 1], 'b': right[:mid + 1], 'e': left[mid:], 'c': right[mid:]}
    lit = ''.join(sorted(k for k, tiles in strokes.items() if set(tiles) == {'1'}))
    black = set()
    for k in lit:
        ys = {'a': [0], 'g': [mid], 'd': [high - 1]}.get(k) or (range(mid + 1) if k in 'fb' else range(mid, high))
        xs = range(wide) if k in 'agd' else [0 if k in 'fe' else wide - 1]
        black |= {(x, y) for x in xs for y in ys}
    drawn = {(x, y) for y, r in enumerate(rows) for x, b in enumerate(r) if b == '1'}
    return STROKES.get(lit) if drawn == black else None


def mosaic(spec):
    line = spec['line']
    laid = [DESK.at_picture_desk(line, w) for w in spec['tries']]
    shown = [letter(rows) for rows in laid]
    i = only(i for i, d in enumerate(shown) if d is not None)
    w = spec['third']
    rest = [line[k:k + w] for k in range(0, len(line), w)][-1]
    assert len(rest) < w
    return [len(laid[0]), len(laid[1]), spec['tries'][i], {'text': [shown[i]]}, len(rest)]


def sign(spec):
    (w, h), a, b = spec['size'], DESK.bits_for(spec['first']), DESK.bits_for(spec['then'])
    assert spec['then'] > spec['first']
    size = [DESK.picture_bits(w, h, depth) // 8 for depth in (a, b)]
    assert w * h % 8 == 0
    return [a, size[0], b, size[1] - size[0], DESK.values(b) - spec['then']]


def level(spec):
    levels, taken, t = spec['levels'], [], 0
    while t < len(levels):
        taken.append(levels[t])
        t += spec['every']
    depth = DESK.bits_for(spec['top'] + 1)
    assert all(0 <= x <= spec['top'] for x in levels)
    return [[str(x) for x in taken], max(taken), max(levels) - max(taken), depth, sum(len(DESK.row(x, depth)) for x in taken)]


def fit(spec):
    rate, bits, time, limit = spec['rate'], spec['bits'], spec['seconds'], spec['limit']
    now = DESK.sound_bits(rate, bits, time)
    assert now > limit
    fewer = last(r for r in range(1, rate + 1) if DESK.sound_bits(r, bits, time) <= limit)
    thinner = last(b for b in range(1, bits + 1) if DESK.sound_bits(rate, b, time) <= limit)
    shorter = last(s for s in range(1, time + 1) if DESK.sound_bits(rate, bits, s) <= limit)
    lost = {'fewer samples a second': 'quick changes, such as high tones', 'fewer bits for each sample': 'small differences in loudness', 'fewer seconds': 'the end of the announcement'}
    return [now, fewer, thinner, shorter, lost[spec['less']]]


def city(spec):
    room, sizes, cut = spec['room'], [], []
    for name, own in spec['names']:
        data = own.encode('utf-8')
        assert len({len(c.encode('utf-8')) for c in own}) == 1, own       # every character of the name takes the same number of bytes
        assert DESK.text_bits(own) == 8 * len(data)
        sizes.append(len(data))
        if len(data) > room:
            kept = data[:room].decode('utf-8', errors='ignore')
            cut.append((name, len(kept), room - len(kept.encode('utf-8'))))
    return sizes + list(only(cut))


def watch(spec):
    (w, h), room = spec['size'], spec['room']
    one, all_ = DESK.picture_bits(w, h, 8 * spec['bytes']) // 8, DESK.video_bits(w, h, 8 * spec['bytes'], spec['pictures'], 1) // 8
    some = last(n for n in range(1, spec['pictures'] + 1) if n * one <= room)
    assert w % 2 == h % 2 == 0
    small = DESK.video_bits(w // 2, h // 2, 8 * spec['bytes'], spec['pictures'], 1) // 8
    return [one, all_, some, small, 'it fits' if small <= room else 'it does not fit']


KINDS = {'A1.2.2/dots': dots, 'A1.2.2/zeros': zeros, 'A1.2.2/mosaic': mosaic, 'A1.2.2/sign': sign, 'A1.2.2/level': level,
         'A1.2.2/fit': fit, 'A1.2.2/city': city, 'A1.2.2/watch': watch}
