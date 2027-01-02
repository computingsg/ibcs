# Takes the diagrams of unit A3.2.2 to the page: every box, every line and every sign that is printed stands here once. The
# lines of the book of cards are checked against the rows (cards.json, read by picture_cards.py), by er_lines.py.
# Writes books/typeset/gen/a3-0202.json.
#
#   python3 books/code/make_a3_0202_data.py
#
# Only what is printed on the pages goes into that file. Where a question asks for a sign, a name or a key, the diagram has
# a place to write (ask) and nothing beside it. Answers are checked by a separate file that is kept out of this repository.
import json, pathlib
import er_lines as er
import picture_cards as pc

here = pathlib.Path(__file__).parent
out_file = here.parent / 'typeset' / 'gen' / 'a3-0202.json'

# ---- the five tables of the book. A line under a name is the primary key, a star a foreign key
FIELDS = dict(Series=['_series', 'border'], Card=['_card_no', 'title', 'series*', 'print_run'], Collector=['_collector_id', 'called', 'block'],
              Copy=['_copy_id', 'card_no*', 'owner*', 'state'], Want=['_collector_id*', '_card_no*'])
assert {t: tuple(f.strip('_*') for f in fields) for t, fields in FIELDS.items()} == {t: pc.columns(t) for t in pc.TABLES}


def box(x, y, *fields, **more):
    return dict(at=[x, y], **(dict(fields=list(fields)) if fields else {}), **more)


def ours(x, y, name):
    return box(x, y, *FIELDS[name])


def link(a, b, at_a=None, at_b=None, say=None, **more):
    """A line. A sign that is not given is not in the data either: the page has a place to draw it."""
    signs = {k: v for k, v in (('at-a', at_a), ('at-b', at_b), ('say', say)) if v}
    return dict(a=a, b=b, **signs, **{k.replace('_', '-'): v for k, v in more.items()})


def diagram(boxes, *links, ask=(), **more):
    d = dict(boxes=boxes, links=list(links), **more)
    if ask:
        d['ask'] = list(ask)
    for i, l in enumerate(links, 1):
        for end in 'ab':
            assert (f'at-{end}' in l) != (f'l{i}{end}' in ask), ('a sign, or a place to draw it', i, end)
    for name, b in boxes.items():
        assert not any(f and f'{name}.{i}' in ask for i, f in enumerate(b.get('fields', []), 1))
    return d


def every_end(links):
    return [f'l{i}{end}' for i in range(1, links + 1) for end in 'ab']


# ---- the worked example, the four signs and "Your turn"
OWNS = ('collector_id', 'owner')
line = diagram(dict(Collector=ours(0, 0, 'Collector'), Copy=ours(74, 0, 'Copy')), link('Collector', 'Copy', 'one', 'none-many', 'owns'))
assert er.today(line, [OWNS]) is True
owns = er.partners(('Collector', 'collector_id'), ('Copy', 'owner'))
assert owns[pc.find('Collector', called='Paati')[0]['collector_id']] == 0 and max(owns.values()) == 3      # said in the table of the example
signs = [dict(words=er.WORDS[s], line=dict(boxes=dict(Collector=box(0, 0), Copy=box(33, 0)), links=[{'a': 'Collector', 'b': 'Copy', 'at-a': None, 'at-b': s}]))
         for s in ('one', 'none-one', 'many', 'none-many')]
turn = diagram(dict(Series=box(0, 0), Card=box(52, 0)), link('Series', 'Card', 'one', None, 'has'), ask=['l1b'])

# ---- the plan of the whole book, for questions 1 to 3
LINES = [('Series', 'Card', 'series', 'series'), ('Card', 'Copy', 'card_no', 'card_no'), ('Collector', 'Copy', *OWNS), ('Collector', 'Want', 'collector_id', 'collector_id'), ('Card', 'Want', 'card_no', 'card_no')]
book = diagram(dict(Series=ours(0, 0, 'Series'), Card=ours(46, 0, 'Card'), Copy=ours(99, -8, 'Copy'), Collector=ours(153, 0, 'Collector'), Want=ours(99, 22, 'Want')),
               *[link(a, b, 'one', 'none-many') for a, b, _, _ in LINES])
assert er.today(book, [(x, y) for _, _, x, y in LINES]) is True and er.today(book, [(x, y) for _, _, x, y in LINES], 'second') is True
q1 = [['One card has', 'copies.'], ['One copy is of', 'card.'], ['One wish belongs to', 'collector.'], ['One collector has', 'wishes.']]

# ---- question 2: five sentences, and every one of them is true in the rows of today
SAYS = {'Each series has two cards.': set(er.partners(('Series', 'series'), ('Card', 'series')).values()) == {2},
        'Each copy has one owner.': set(er.partners(('Copy', 'owner'), ('Collector', 'collector_id')).values()) == {1},
        'Each card has at least one copy in the book.': min(er.partners(('Card', 'card_no'), ('Copy', 'card_no')).values()) >= 1,
        'Nobody has more than three copies.': max(owns.values()) <= 3,
        'Each wish names one card.': set(er.partners(('Want', 'card_no'), ('Card', 'card_no')).values()) == {1}}
assert all(SAYS.values())

# ---- question 3: one Uncle has two copies of the gecko; Paati has none, and wants two cards
paati = pc.find('Collector', called='Paati')[0]['collector_id']
assert len(pc.find('Copy', owner=1, card_no='007')) == 2 and not pc.find('Copy', owner=paati) and len(pc.find('Want', collector_id=paati)) == 2
q3 = ['Today she has no copy and wants two cards.', 'On Saturday she gets one, and crosses out this wish.']

# ---- Landing 2
q4 = diagram(dict(Artist=box(0, 0, '_artist_id', 'called'), Card=box(58, 0, *FIELDS['Card'], 'artist_id*'), Story=box(116, 0, '_story_id', 'card_no*', 'told')),
             link('Artist', 'Card', say='drew'), link('Card', 'Story', say='has'), ask=every_end(2))
q5 = diagram(dict(Collector=box(0, 0), Copy=box(60, 0)), link('Collector', 'Copy', 'none-many', 'one', 'owns'))       # the line of the example again, as the gecko leaves it
assert [c['copy_id'] for c in pc.find('Copy', owner=1)] == [101, 102, 104]
q6 = diagram(dict(Collector=box(0, 0), Album=box(46, 0), Page=box(90, 0), Copy=box(136, 0)),
             link('Collector', 'Album', 'one', 'none-many', 'keeps'), link('Album', 'Page', 'one', 'many', 'has'), link('Page', 'Copy', 'none-one', 'none-many', 'shows'))
can_it_be = ['an album without a page', 'a page without a copy', 'a copy on two pages', 'a copy on no page', 'an album that two collectors keep together']

# ---- Landing 3
four = dict(Word=box(0, 0), Sign=box(52, 0), Clip=box(104, 0), Signer=box(156, 0))
q7 = diagram(four, link('Word', 'Sign', 'many', 'many', 'means'), link('Sign', 'Clip', 'one', 'one', 'is in'), link('Signer', 'Clip', 'one', 'many', 'signs'), style='diamond')
q7_empty = diagram(four, *[link(l['a'], l['b'], say=l['say']) for l in q7['links']], ask=every_end(3))
q8 = diagram(dict(Violin=box(0, 0, '_violin_id', 'made_in', 'player_id*'), Player=box(62, 0, '_player_id', 'called')), link('Player', 'Violin', say='plays'), ask=every_end(1))
q9 = diagram(dict(Film=box(0, 0, '_film_id', 'title', 'year'), X=dict(at=[60, 0], name=None, fields=[None] * 3, w=40), Actor=box(122, 0, '_actor_id', 'called')),
             link('Film', 'X'), link('Actor', 'X'), ask=[*every_end(2), 'X', 'X.keys'])
q10 = diagram(dict(Job=box(0, 0, '_job_id', 'pages', 'from_lang*', 'into_lang*'), Language=box(70, 0, '_lang', 'family')),
              link('Language', 'Job', 'one', 'none-many', 'from', slide_a=-5, slide_b=-5), link('Language', 'Job', 'one', 'none-many', 'into', slide_a=5, slide_b=5))
needs = dict(name='Needs', cols=['_job_id*', '_lang*', 'side'])

# ---- Landing 4: four boxes, and nothing between them
q11 = diagram(dict(Trench=box(0, 0), Find=box(60, 0), Photo=box(120, 0), Digger=box(60, 27)))

# ---- the doors
door6 = diagram(dict(Voter=box(0, 0), Address=box(56, 0)), link('Voter', 'Address', 'many', 'one', 'lives at'))
door7 = diagram(dict(Person=box(0, 0), Number=box(48, 0)), link('Person', 'Number', say='uses'), ask=every_end(1))

out = dict(line=line, signs=signs, turn=turn, book=book, q1=q1, q2=list(SAYS), q3=q3, q4=q4, q5=q5, q6=q6, can_it_be=can_it_be, q7=q7, q7_empty=q7_empty, q8=q8, q9=q9, q10=q10, needs=needs, q11=q11,
           door6=door6, door7=door7, want=dict(rows=len(pc.rows('Want')), people=len(pc.rows('Collector')), cards=len(pc.rows('Card'))))
out_file.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
n = sum('boxes' in d for d in out.values()) + len(signs)
print(f'unit A3.2.2: {n} diagrams, {sum(len(d.get("ask", [])) for d in out.values() if isinstance(d, dict))} places to fill in, and the rows of the cards go with all {len(LINES)} lines of the book; wrote {out_file.name}')
