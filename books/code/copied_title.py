"""A fact that stands in two tables: what one reading of a board looks at, with and without copied columns.

A board on the wall shows a line for each copy of a picture card: the title of the card, and who has it. The title stands in
Card, and what the owner is called stands in Collector. So for every row of Copy the machine finds one row of Card and one
of Collector, by their keys. A column that is copied into Copy saves such a way, and has to be kept right from then on.

  board(copied)            the lines of the board, and how many rows of each table were looked at to make them.
                           copied: the columns that stand in Copy as well, such as ('title',)
  readings(hours, every)   how often the board is read when it is read every so many seconds
  rows_to_write(...)       how many rows have to be written when a fact in Card or Collector changes

The lines are the same whatever is copied, and the same as those of a join in SQL: board() stops if they are not. A row that
is found by its key counts as one. A real machine reads whole pages of rows and keeps many of them in memory, so these
counts compare two plans. They say nothing about seconds.

    python3 books/code/copied_title.py      prints the board, and the counts for the tables in 3NF
"""
import picture_cards as pc

FROM = {'title': 'Card', 'called': 'Collector', 'block': 'Collector'}          # where each column of the board comes from
JOINED = ('SELECT title, called, block FROM Copy JOIN Card ON Copy.card_no = Card.card_no '
          'JOIN Collector ON Copy.owner = Collector.collector_id ORDER BY copy_id')


def board(copied=()):
    card = {r['card_no']: r for r in pc.rows('Card')}
    person = {r['collector_id']: r for r in pc.rows('Collector')}
    looked, lines = {'Copy': 0, 'Card': 0, 'Collector': 0}, []
    for c in pc.rows('Copy'):
        looked['Copy'] += 1
        there = {'Card': card[c['card_no']], 'Collector': person[c['owner']]}
        # a copied column stands in the row of Copy, so its table is left alone unless another column is needed from it
        for table in {FROM[k] for k in FROM if k not in copied}:
            looked[table] += 1
        lines.append(tuple(there[FROM[k]][k] for k in FROM))
    pc.same(JOINED, lines, ordered=True)
    return lines, looked


def readings(hours, every):
    return hours * 3600 // every


def rows_to_write(table, key, copied=()):
    """One row in the table itself, and every row of Copy that carries a copied column of it."""
    points_at = {'Card': 'card_no', 'Collector': 'owner'}[table]
    carries = any(FROM[k] == table for k in copied)
    return 1 + (len(pc.find('Copy', **{points_at: key})) if carries else 0)


if __name__ == '__main__':
    lines, looked = board()
    for title, called, block in lines:
        print(f'{title:<24}{called}, Blk {block}')
    print(', '.join(f'{t}: {n}' for t, n in looked.items()), 'rows looked at')
