"""The log of the first Saturday in Blk 3: three swaps, and the six copies that changed hands.

The rows in cards.json are those of the second Saturday at noon. The swaps below came a week before that, so each of
these copies lies with its taker in cards.json. Level 2 of the block, the week of the plan, works on this log.

  log()                one wide table: a row for each copy that moved, with all that is known about it
  sheet()              the same evening as somebody typed it, one line for each swap
  part(rows, names)    some columns of a table, and every row once
  join(a, b)           two tables put together wherever the columns with the same name hold the same
  six(rows)            a log in six tables
  together(tables)     the six tables put together again, as a log

    python3 books/code/first_saturday.py      prints the sheet and the log
"""
import picture_cards as pc

# swap, time, table beside the playground, the copy that changed hands, from whom, to whom. Each swap moves two copies
FIRST_EVENING = (
    (1, '19:05', 1, 101, 3, 1), (1, '19:05', 1, 113, 1, 3),
    (2, '19:20', 2, 105, 4, 2), (2, '19:20', 2, 109, 2, 4),
    (3, '19:40', 1, 112, 1, 5), (3, '19:40', 1, 104, 5, 1))
LOG = ('swap', 'time', 'place', 'copy_id', 'card_no', 'title', 'series', 'border', 'giver', 'g_called', 'g_block', 'taker', 't_called', 't_block')
SHEET = ('swap', 'time', 'place', 'one', 'gives', 'other', 'gives_back')

CARD = {c['card_no']: c for c in pc.rows('Card')}
BORDER = {s['series']: s['border'] for s in pc.rows('Series')}
PERSON = {p['collector_id']: p for p in pc.rows('Collector')}
COPY = {c['copy_id']: c for c in pc.rows('Copy')}


def log():
    out = []
    for swap, time, place, copy, giver, taker in FIRST_EVENING:
        card, g, t = CARD[COPY[copy]['card_no']], PERSON[giver], PERSON[taker]
        out.append(dict(zip(LOG, (swap, time, place, copy, card['card_no'], card['title'], card['series'], BORDER[card['series']],
                                  giver, g['called'], g['block'], taker, t['called'], t['block']))))
    return out


def sheet():
    who = lambda p: f'{p} {PERSON[p]["called"]}, Blk {PERSON[p]["block"]}'
    what = lambda c: f'{c} {CARD[COPY[c]["card_no"]]["title"]}'
    out = []
    for first, second in zip(FIRST_EVENING[::2], FIRST_EVENING[1::2]):
        swap, time, place, copy, giver, taker = first
        assert second[:3] == first[:3] and second[4:] == (taker, giver), 'a swap goes both ways'
        out.append(dict(zip(SHEET, (swap, time, place, who(giver), what(copy), who(taker), what(second[3])))))
    return out


def part(rows, names):
    out = []
    for r in rows:
        p = {n: r[n] for n in names}
        if p not in out:
            out.append(p)
    return out


def join(a, b):
    same = [n for n in a[0] if n in b[0]]
    out = []
    for r in a:
        for s in b:
            if all(r[n] == s[n] for n in same) and {**r, **s} not in out:
                out.append({**r, **s})
    return out


def people(rows):
    """Everybody who gives or takes, each once, by number."""
    both = [{'collector_id': r[who], 'called': r[who[0] + '_called'], 'block': r[who[0] + '_block']} for r in rows for who in ('giver', 'taker')]
    return sorted(part(both, ('collector_id', 'called', 'block')), key=lambda p: p['collector_id'])


def six(rows):
    return {
        'Swap': part(rows, ('swap', 'time', 'place')),
        'Moved': part(rows, ('swap', 'copy_id', 'giver', 'taker')),
        'Copy': part(rows, ('copy_id', 'card_no')),
        'Card': part(rows, ('card_no', 'title', 'series')),
        'Series': part(rows, ('series', 'border')),
        'Collector': people(rows),
    }


def together(t):
    """Collector is used twice, once for the giver and once for the taker, with names of its own for each."""
    as_who = lambda w: [{w: p['collector_id'], w[0] + '_called': p['called'], w[0] + '_block': p['block']} for p in t['Collector']]
    out = t['Moved']
    for other in (t['Swap'], t['Copy'], t['Card'], t['Series'], as_who('giver'), as_who('taker')):
        out = join(out, other)
    return [{n: r[n] for n in LOG} for r in out]


def check():
    rows = log()
    for r in rows:
        assert COPY[r['copy_id']]['owner'] == r['taker'], r                 # a week later the copy is where it went
        assert not pc.find('Want', collector_id=r['giver'], card_no=r['card_no']), r     # and nobody gave away what they want
    back = together(six(rows))
    assert len(back) == len(rows) and all(r in rows for r in back)
    # the same by SQLite: the six tables, and the log as one question to them
    db = pc.sqlite3.connect(':memory:')
    for name, t in six(rows).items():
        db.execute(f'CREATE TABLE {name} ({", ".join(t[0])})')
        db.executemany(f'INSERT INTO {name} VALUES ({", ".join("?" * len(t[0]))})', [tuple(r.values()) for r in t])
    got = db.execute('SELECT Swap.swap, time, place, Copy.copy_id, Card.card_no, title, Series.series, border, giver, G.called, G.block, taker, T.called, T.block '
                     'FROM Moved JOIN Swap ON Moved.swap = Swap.swap JOIN Copy ON Moved.copy_id = Copy.copy_id JOIN Card ON Copy.card_no = Card.card_no '
                     'JOIN Series ON Card.series = Series.series JOIN Collector G ON giver = G.collector_id JOIN Collector T ON taker = T.collector_id').fetchall()
    assert sorted(got) == sorted(tuple(r.values()) for r in rows)


check()

if __name__ == '__main__':
    for name, t in {'Sheet': sheet(), 'Log': log()}.items():
        print(f'\n{name}({", ".join(t[0])})')
        for r in t:
            print('   ' + ' | '.join(str(v) for v in r.values()))
