# Takes what unit A4.1.2 prints from its model (which_machine.py), checks it, and writes it to books/typeset/gen/a4-0102.json.
#
#   python3 books/code/make_a4_0102_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import which_machine as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0102.json'
HOUR = 3600

# ---- the guess and the worked example: how much comes in, how often the network looks, which machine is enough
NIGHT = 8 * HOUR                                                # from 10 pm to 6 am
ROWS, ROW_BYTES = 40, 16
comes, kept = w.sound(NIGHT), ROWS * ROW_BYTES
assert comes % kept == 0
night = dict(seconds=NIGHT, numbers=16_000, each=2, comes=comes, rows=ROWS, row=ROW_BYTES, kept=kept, times=comes // kept)
assert w.sound(1) * NIGHT == comes
guess = [1_000, 30_000, 1_000_000]
assert sorted(guess, key=lambda g: abs(g - night['times']))[0] == guess[-1] and max(guess[i + 1] / guess[i] for i in (0, 1)) >= 30      # far enough apart to guess

ROUNDS = 60
learn = w.looks(10_000, ROUNDS)
tries = w.looks(12, ROUNDS)
slow, fast = (w.seconds(learn, m, large=True) for m in ('laptop', 'gpu'))
example = dict(pictures=10_000, rounds=ROUNDS, looks=learn, tries=tries, large=[int(w.speed(m, True)) for m in ('laptop', 'gpu')],
               laptop_s=int(slow), laptop=w.clock(slow), gpu=w.clock(fast))
assert [u for _, u in example['laptop']] == ['hours', 'minutes'] and [u for _, u in example['gpu']] == ['minutes']
turn = dict(rows=300, rounds=ROUNDS, speed=w.speed('laptop'))
w.clock(w.seconds(w.looks(turn['rows'], ROUNDS), 'laptop'))      # whole seconds

# ---- question 1: the small network on three machines
speeds = [w.speed(m) for m in w.MACHINES]
one = dict(speeds=speeds, rows=12_000, rounds=ROUNDS)
for m in ('chip', 'laptop'): w.clock(w.seconds(w.looks(one['rows'], ROUNDS), m))
# ---- question 2: the plan, and the line out of the flat
plan = ['Kaypoh listens from 10 pm to 6 am.', 'Kaypoh sends every second of sound to a rented machine.', 'The rented machine finds the bursts and counts the knocks.',
        'It sends back one row for each burst.', 'Kaypoh keeps the rows.']
two = dict(plan=plan, line=5_000_000, second=w.sound(1))
# ---- question 3: the large network on the same machines, with one place left empty
large = [None] + [int(w.speed(m, True)) for m in w.MACHINES[1:]]
three = dict(large=large, times=w.AS_LARGE, pause=5)
# ---- question 4: the electricity
four = dict(watts=[w.WATTS[m] for m in ('gpu', 'laptop', 'chip')], minutes=w.clock(fast)[0][0], hours=NIGHT // HOUR)
for m in ('gpu', 'laptop', 'chip'):
    wh = w.watt_hours(m, fast if m == 'gpu' else NIGHT)
    assert wh == int(wh), (m, wh)
# ---- question 5: a way there and back
five = dict(good=0.2, bad=30)
# ---- question 6: photos of the sky
six = dict(each=500, most=300, eclipse=12_000)
assert six['most'] < six['each'] and w.how_many(six['eclipse'], six['each']) * six['each'] == six['eclipse']
# ---- question 8 and the doors
eight = dict(pictures=200, courts=12, learned=400_000, more=300, halls=25)
door1 = dict(a_second=10, ms=12, could=80)
assert door1['could'] * door1['ms'] < 1000
door5 = dict(a_day=50, days=100, buy=30_000, after=600)
assert door5['buy'] == door5['a_day'] * door5['after']

out = dict(night=night, guess=guess, example=example, turn=turn, q1=one, q2=two, q3=three, q4=four, q5=five, q6=six, q8=eight, door1=door1, door5=door5)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f"unit A4.1.2: a night of {night['comes']:,} bytes, {len(speeds)} machines with two networks, a plan of {len(plan)} lines; wrote {out_file.name}")
