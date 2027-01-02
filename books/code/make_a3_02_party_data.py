# Takes what the problem set of A3.2 prints from six lines of the public file of resale flats (resale_lines.py), checks it, and
# writes it to books/typeset/gen/a3-02-party.json. The set is the mixed review of Level 2 of Blk 3.
#
#   python3 books/code/make_a3_02_party_data.py
#
# Answers to the questions are not written to this file, and this script does not state them. They are worked out and checked
# by a separate file that is kept out of this repository.
import json
import pathlib

import resale_lines as rl

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-02-party.json'

OUTSIDE = ('month', 'town')                                   # two columns are the same in all six lines. The text says them, and the table leaves them out
IN_FILE = 240_000                                             # the file had 245,500 lines in November 2026, and it grows every day
ONE, TWO = 'A', 'E'                                           # the lines whose lease question 2 follows back
SUPPOSE = 300                                                 # lines of one block, made up

assert all(len({rl.cell(k, c) for k in rl.LINES}) == 1 for c in OUTSIDE)
shown = [c for c in rl.COLUMNS if c not in OUTSIDE]

# question 2: both leases began in the year that the file gives, so the page may print this year and ask for the month
years = [rl.began(k)[0] for k in (ONE, TWO)]
assert [str(y) for y in years] == [rl.cell(k, 'lease_commence_date') for k in (ONE, TWO)]

data = {
    'columns': shown, 'lines': [[k, *(rl.cell(k, c) for c in shown)] for k in rl.LINES],
    'same': {c: rl.cell('A', c) for c in OUTSIDE}, 'in_file': IN_FILE,
    'lease': rl.LEASE, 'back': [[rl.cell(k, 'block'), k, y] for k, y in zip((ONE, TWO), years)],
    'suppose': SUPPOSE, 'block': rl.cell(TWO, 'block'),
}
out_file.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'problem set A3.2: {len(rl.LINES)} real lines with {len(rl.COLUMNS)} columns agree with the model; wrote {out_file.name}')
