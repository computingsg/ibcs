"""The size of a card: what the runners carry, by the program that made the table of question 6, code/long_letter.py. It
works with the number of cards, and site/labs/a2-0303.js cuts the letter card by card."""
from long_letter import carried

SIZES = (10, 20, 30, 40, 60, 90, 120, 180, 360)


def run(s):
    cards, first, again, total = carried(360, s['label'], SIZES[s['size']], s['lost'])
    return {'cards': cards, 'labels': first - 360, 'again': again, 'all': total}
