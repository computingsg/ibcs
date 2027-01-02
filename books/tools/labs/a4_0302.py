"""Turn a label round. site/labs/a4-0302.js sorts twelve sums and takes the first k. Here nothing is sorted: a ring grows round the
new sound, step by step, and whoever it reaches may vote, until k have voted. The sounds come from code/knocks.json."""
import json
import pathlib

SOUNDS = json.loads((pathlib.Path(__file__).resolve().parents[2] / 'code' / 'knocks.json').read_text())['labelled']
NEW = {1: (3, 4), 2: (12, 4), 3: (2, 9), 4: (7, 1), 5: (4, 9), 6: (2, 1)}


def run(s):
    knocks, gap = NEW[s['sound']]
    near, sums, now, right, ring = [], [], 0, 0, 0       # now and right: persons minus pipes, with this list and with the right one
    while len(near) < s['k']:
        for sound in SOUNDS:
            if (sound['knocks'] - knocks) ** 2 + (sound['gap'] - gap) ** 2 == ring:
                near.append(sound['no'])
                sums.append(ring)
                voice = 1 if sound['maker'] == 'person' else -1
                right += voice
                now += -voice if s['round'][sound['no'] - 1] else voice
        ring += 1
    assert len(near) == s['k'], 'two sounds lie equally far at the edge of the ring'
    return {'near': near, 'sums': sums, 'persons': (s['k'] + now) // 2, 'pipes': (s['k'] - now) // 2,
            'says': 'person' if now > 0 else 'pipe', 'was': 'person' if right > 0 else 'pipe'}
