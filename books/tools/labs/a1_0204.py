"""Two referees and their cards, read by the book's own model of logic. site/labs/a1-0204.js builds each rule as a tree and
works it out case by case; here a card is a text, as it is printed, and code/logic_model.py reads it, makes its truth table,
counts its gates and writes it back."""
from logic_model import column, gates, read, words

CARDS = ('NOT (C AND S)', 'NOT C AND NOT S', 'C OR (NOT C AND S)', 'NOT (C OR NOT S)', 'C AND (NOT C OR S)', '(C OR S) AND NOT (C AND S)')


def card(text):
    rule = read(text, 'CS')
    return {'rule': words(rule), 'gates': gates(rule), 'flag': list(column(rule, 'CS'))}


def run(s):
    c, t, whole = s['n']
    first, yours = card(CARDS[s['card'] - 1]), card(f"{'NOT' if whole else ''} ({'NOT' if c else ''} C {s['g']} {'NOT' if t else ''} S)")
    return {'first': first, 'yours': yours, 'differ': sum(a != b for a, b in zip(first['flag'], yours['flag']))}
