# Takes what the problem set of A4.4 prints from the glasses that write: the mixed review of A4.4.1 and A4.4.2. The model is
# glasses_that_write.py.
#
#   python3 books/code/make_a4_04_party_data.py
#
# It writes books/typeset/gen/a4-04-party.json. Answers to the questions are not written to this file, and this script does
# not state them. They are worked out and checked by a separate file that is kept out of this repository.
import json
import pathlib

import glasses_that_write as w

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a4-04-party.json'

# question 1: three guests, one question, and three answers that look alike on the glasses
GUESTS = [
    ['your aunt', 'comes early: “I was looking forward to it.”'],
    ['your uncle', 'does not come: “I told you that it would be hard.”'],
    ['your cousin', 'comes, yawns, and leaves after the soup'],
]
WRITTEN = 'CAN'
assert len({what for _, what in GUESTS}) == len(GUESTS)

# question 2: the rule changes this sentence, and what is left still reads like a sentence
assert all(0 < sure < 100 for _, sure in w.ORDER) and 0 < len(w.leave_out(w.ORDER)) < len(w.ORDER)

# question 3: whole numbers in the last column, which the page leaves open
rates = [w.right_in_100(*lunch) for lunch in w.LUNCHES.values()]
assert all(r == int(r) for r in rates) and all(right < said for said, right in w.LUNCHES.values())

data = {
    'written': WRITTEN, 'guests': GUESTS, 'limit': w.LIMIT, 'order': w.ORDER,
    'lunches': [[week, *lunch] for week, lunch in w.LUNCHES.items()],
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A4.4: {len(GUESTS)} guests, {len(w.ORDER)} words and {len(w.LUNCHES)} lunches agree with the model; wrote {out_file.name}')
