# Takes what unit A3.2.5 prints from the log of the first Saturday (first_saturday.py), checks it with the model of the normal
# forms (normal_forms.py), and writes it to books/typeset/gen/a3-0205.json.
#
#   python3 books/code/make_a3_0205_data.py
#
# Only what is printed on the pages goes into that file: the log, the lanes of the worked example, the small tables and the
# cases of the questions. Answers to the questions are not made here. They are checked by a separate file that is kept out of
# this repository.
import json, pathlib
import first_saturday as fs
import normal_forms as nf
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0205.json'

# ---- the log, in the nine columns of this flat. Its rules are facts of the estate: a swap has one time, a copy is a copy of
# one card, a card has one title and one series, and the organizer prints one border for each series
COLS = ('swap', 'time', 'copy_id', 'card_no', 'title', 'series', 'border', 'giver', 'taker')
KEY = ('swap', 'copy_id')
LOG = [{c: r[c] for c in COLS} for r in fs.log()]
RULES = [(('swap',), ('time',)), (('copy_id',), ('card_no',)), (('card_no',), ('title', 'series')), (('series',), ('border',)), (KEY, ('giver', 'taker'))]
NUMBERS = [str(i + 1) for i in range(len(LOG))]


def heads(cols, key):
    return [('_' if c in key else '') + c for c in cols]


def table(name, cols, key, rows, **more):
    return dict(name=name, cols=heads(cols, key), rows=[[r[c] for c in cols] if isinstance(r, dict) else list(r) for r in rows], **more)


# the worked example says: the key, the first form and no more, because of lane a; and lane d
assert nf.keys(COLS, RULES) == [KEY] and nf.form(COLS, RULES) == (1, (('swap',), ('time',)))
assert all(nf.breaks(LOG, a, b) == [] for a, b in RULES)
log = table('Log', COLS, KEY, LOG, sub='last Saturday', letters=NUMBERS)
lanes = dict(name='Log', cols=heads(COLS, KEY), deps=[{'from': a[0] if len(a) == 1 else list(a), 'to': b[0] if len(b) == 1 else list(b), 'mark': m} for (a, b), m in zip(RULES, 'abcde')])

SERIES = 'Animals'
border = dict(log=sum(r['series'] == SERIES for r in LOG), alone=sum(s['series'] == SERIES for s in pc.rows('Series')))
assert border == dict(log=3, alone=1)

# ---- question 1: four small tables, all taken from the same rows
CARDS = [{**c, 'border': fs.BORDER[c['series']]} for c in pc.rows('Card')]
four = [
    table('Swap', ('swap', 'time', 'copies'), ('swap',), [dict(swap=s, time=r['time'], copies=', '.join(str(x['copy_id']) for x in LOG if x['swap'] == s)) for s in (1, 2) for r in [next(x for x in LOG if x['swap'] == s)]], sub='table A'),
    table('Moved', ('swap', 'copy_id', 'giver', 'time'), KEY, LOG[:3], sub='table B'),
    table('Card', ('card_no', 'title', 'series', 'border'), ('card_no',), [c for c in CARDS if c['card_no'] in ('007', '012', '041')], sub='table C'),
    table('Collector', ('collector_id', 'called', 'block'), ('collector_id',), [p for p in pc.rows('Collector') if p['collector_id'] in (1, 3, 4)], sub='table D')]

# ---- question 2: swap 2 leaves the log. Every row of it is named on the page
BACK = 2
gone = [i + 1 for i, r in enumerate(LOG) if r['swap'] == BACK]
assert gone == [3, 4]
facts = ['the time of swap 2', 'the title of card 041', 'the border of Animals', 'which card copy 105 is', 'the border of Places', 'who gave copy 112']

# ---- questions 3 and 4: the new border, and the series that nobody has swapped yet (the other set of rows has it already)
NEW, FIFTH = 'brown bark', next(s for s in pc.rows('Series', 'second') if s not in pc.rows('Series'))
assert LOG[0]['series'] == SERIES and NEW not in {s['border'] for s in pc.rows('Series', 'second')}

# ---- question 5: four statements about the rows
say = lambda a, b: f'{a} → {b}'
statements = [say('series', 'card_no'), say('card_no', 'series'), say('giver', 'taker'), say('time', 'swap')]

# ---- question 6: one cut, and four corrections
REST = tuple(c for c in COLS if c != 'time')
cut = [dict(name='Swap', cols=['_swap', 'time']), dict(name='Moved', cols=['_swap*' if c == 'swap' else h for c, h in zip(REST, heads(REST, KEY))])]
assert nf.keys(REST, [r for r in RULES if 'time' not in r[1]]) == [KEY]
assert sorted(map(str, fs.join(fs.part(LOG, ('swap', 'time')), fs.part(LOG, REST)))) == sorted(str({**{c: r[c] for c in ('swap', 'time')}, **{c: r[c] for c in REST}}) for r in LOG)
assert fs.COPY[102]['card_no'] == LOG[0]['card_no'] and LOG[0]['copy_id'] == 101
corrections = ['Swap 3 was at 19:45.', 'In swap 1 it was copy 102, another House gecko, and not copy 101.', 'Card 007 gets the title Wall gecko.', 'The series Places gets a new border.']

# ---- question 7: a removal firm
firm = dict(name='Box', cols=['move', 'box', 'day', 'crew', 'phone', 'room'], decided=['day', 'crew', 'phone', 'room'])

# ---- question 8: a cell, and what somebody asks it
cells = [dict(cell='size', of='a carpet, in cm', holds='160 x 230', ask='Which carpets are narrower than 150 cm?'),
         dict(cell='days', of='a swimming teacher', holds='Mon, Wed, Sat', ask='Who teaches on a Wednesday?'),
         dict(cell='address', of='at a printer of envelopes', holds='Blk 12, #03-04', ask='What is to stand on envelope 77?'),
         dict(cell='built', of='an old house', holds='1894', ask='Which houses are older than 1900?'),
         dict(cell='address', of='at a lift company', holds='Blk 12, #03-04', ask='How many homes are on each floor of Blk 12?')]
assert cells[2]['holds'] == cells[4]['holds']

# ---- question 9: an escape room
room = dict(name='Booking', cols=['_day', '_start', '_room', 'customer'],
            more=[['seats', 'how many people fit into the room'], ['phone', 'the phone number of the customer'], ['minutes', 'how long these people took to get out'],
                  ['helpers', 'the names of the two helpers of this booking'], ['weekday', 'Monday, Tuesday and so on']])

# ---- question 10: a guide, walks and languages
guide = dict(name='Guide', cols=['_guide', '_walk', '_language'], no=4, walks=['mangrove', 'birds', 'night'], languages=['Tamil', 'English'], learns='Malay')

# ---- question 11: the samples of research ships. The page asks for the key, so the columns are printed without one
SAMPLE = ('voyage', 'bottle', 'depth_m', 'ship', 'lab', 'lab_phone')
rows = [(7, 1, 5, 'Sandpiper', 'Salt', 4410), (7, 2, 5, 'Sandpiper', 'Plankton', 4425), (7, 3, 90, 'Sandpiper', 'Salt', 4410), (8, 1, 5, 'Kingfisher', 'Salt', 4410), (9, 1, 40, 'Sandpiper', 'Plankton', 4425)]
sample = dict(name='Sample', cols=list(SAMPLE), rows=[list(r) for r in rows], keys=False)

# ---- door 10: a table whose form is told in the question
shops = dict(name='Delivery', cols=['_delivery_no', 'shop', 'shop_city', 'day'])

out = dict(log=log, lanes=lanes, border=border, four=four, back=dict(swap=BACK, rows=gone, facts=facts), gecko=dict(series=SERIES, border=NEW, row=1),
           fifth=FIFTH, columns=len(COLS), statements=statements, cut=cut, corrections=corrections, firm=firm, cells=cells, room=room, guide=guide, sample=sample, shops=shops)
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'unit A3.2.5: the log of {len(LOG)} rows and {len(COLS)} columns agrees with its {len(RULES)} lanes, and the cut of question 6 joins to it again; wrote {out_file.name}')
