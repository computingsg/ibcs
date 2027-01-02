# Takes what unit A4.4.1 prints from a model of one month of sounds (month_of_letters.py), checks it, and writes it to
# books/typeset/gen/a4-0401.json.
#
#   python3 books/code/make_a4_0401_data.py
#
# Only what is printed on the pages goes into that file. Answers to the questions are not made here. They are checked by a
# separate file that is kept out of this repository.
import json, pathlib
import month_of_letters as m

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-0401.json'

# ---- the worked example: one month, and the letters that go out in it
HEARD, PEOPLE, RIGHT = 1000, 50, 90
one = m.month(HEARD, PEOPLE, RIGHT)
assert sum(one.values()) == HEARD and one['found'] + one['missed'] == PEOPLE
example = dict(heard=HEARD, people=PEOPLE, pipes=HEARD - PEOPLE, right=RIGHT // 10, **one, letters=m.letters(one), in_ten=round(m.in_ten(one['blamed'], m.letters(one))))

# ---- the same month with a better box: only what it is right is printed
BETTER = 98
assert all(isinstance(v, int) for v in m.month(HEARD, PEOPLE, BETTER).values())

# ---- question 1: three months. The middle one is the month of the worked example, the two others are left to the learner
MONTHS = (500, 50, 10)
assert MONTHS[1] == PEOPLE
for people in MONTHS:
    got = m.month(HEARD, people, RIGHT)
    assert abs(m.in_ten(got['blamed'], m.letters(got)) - round(m.in_ten(got['blamed'], m.letters(got)))) < 0.25      # so "about" holds

# ---- question 10: what a picture takes, in watt-hours, rounded from the study
PICTURE = dict(tries=200, each=round(2.907), phone=20)
assert m.charges(PICTURE['tries'], PICTURE['each'], PICTURE['phone']) % 1 == 0

# ---- question 11: a term of essays
ESSAYS = dict(all=800, machine=40, right=95)
m.month(ESSAYS['all'], ESSAYS['machine'], ESSAYS['right'])

out = dict(example=example, better=BETTER, months=MONTHS, picture=PICTURE, essays=ESSAYS)
out_file.write_text(json.dumps(out, ensure_ascii=False) + '\n')
print(f'unit A4.4.1: one month of {HEARD:,} sounds with {example["letters"]} letters, {len(MONTHS) - 1} more months to work out, one better box, {PICTURE["tries"]} pictures, {ESSAYS["all"]} essays; wrote {out_file.name}')
