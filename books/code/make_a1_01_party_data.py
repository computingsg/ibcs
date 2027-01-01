# Works out what the block party of A1.1 (floor 01 of Blk A1) prints, from the model live_show.py.
#
#   python3 books/code/make_a1_01_party_data.py
#
# It writes books/typeset/gen/a1-01-party.json: the size of a frame, the pace of the camera, the line from the tent,
# the discs of the committee, and the three steps of a frame in the laptop. Answers to the questions are not written
# to that file, and this file does not state them. They are worked out and checked by a separate file that is kept
# out of this repository.
import json
import pathlib

import live_show as live

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a1-01-party.json'
MILLION = 1_000_000

# the page rounds the raw frame to whole millions of bits, and the rounding must not change what gets through the line
raw = live.frame_bits()
round_raw = round(raw / MILLION) * MILLION
assert abs(raw - round_raw) < round_raw / 100
assert live.through_the_line(raw) == live.through_the_line(round_raw)
a_minute = live.FRAMES_A_SECOND * 60
assert live.through_the_line(round_raw) < a_minute, 'with no compression the line cannot keep up'
assert live.LINE_BITS_A_SECOND > live.SENT_BITS_A_SECOND, 'with compression it can'
assert live.LINE_BITS_A_SECOND < live.RESIDENTS * live.SENT_BITS_A_SECOND, 'the tent cannot serve every resident by itself'

# a frame is cut into whole blocks, and one core fewer than the fewest is too slow
fewest = live.cores_that_keep_up()
assert live.frame_ms_with(fewest) <= live.FRAME_MS < live.frame_ms_with(fewest - 1)

# three discs, and exactly one of them is the smallest that holds the film
DISCS = [['CD', 700], ['DVD', 4700], ['Blu-ray', 25000]]
film = live.film_bytes()
assert film % MILLION == 0
assert DISCS == sorted(DISCS, key=lambda d: d[1]) and DISCS[0][1] * MILLION < film < DISCS[-1][1] * MILLION

# the laptop: some of the four ways keep up with the camera and some do not, and the learner writes whole numbers
pace = {(who, over): live.per_second(live.STEPS[who], over) for who in live.STEPS for over in (False, True)}
keeps_up = [k for k, v in pace.items() if v >= live.FRAMES_A_SECOND]
assert 0 < len(keeps_up) < len(pace)
assert all(v.denominator == 1 for k, v in pace.items() if k != ('cpu', False))
assert live.STEPS['gpu']['squeeze'] == live.COPY_MS + live.WORK_MS and live.WORK_MS % 2 == 0
for who, steps in live.STEPS.items():
    assert live.one_frame(steps) == sum(steps.values()), 'an overlap does not change the time of one frame'
example = pace[('cpu', False)]

data = {
    'width': live.WIDTH, 'height': live.HEIGHT, 'pixel_bits': live.BITS_A_PIXEL, 'block': live.BLOCK, 'core_ms': live.CORE_MS_A_BLOCK,
    'fps': live.FRAMES_A_SECOND, 'frame_ms': live.FRAME_MS, 'a_minute': a_minute,
    'raw_millions': round_raw // MILLION, 'line_millions': live.LINE_BITS_A_SECOND // MILLION, 'sent_millions': live.SENT_BITS_A_SECOND // MILLION,
    'hours': live.HOURS, 'residents': live.RESIDENTS, 'next_year': live.NEXT_YEAR, 'discs': DISCS,
    'steps': live.STEPS, 'copy_ms': live.COPY_MS, 'work_ms': live.WORK_MS, 'less_work_ms': live.WORK_MS // 2,
    'example': {'ms': sum(live.STEPS['cpu'].values()), 'a_second': float(example)},
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
print(f'block party A1.1: the line, the cores, the discs and the two laptops agree with the model; wrote {out_file.name}')
