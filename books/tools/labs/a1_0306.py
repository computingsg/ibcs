"""Left, left, stop, walked by the book's own model (code/blind_walk.py). How a walk ends is read off a walk of 240 whistles:
site/labs/a1-0306.js says it from the lateness and the patience alone."""
import blind_walk as w

SHOWN, LONG = 24, 240


def run(s):
    rows = w.walk(w.hoarse(s['band']), start=s['start'], whistles=LONG, late=s['late'])
    lanes = w.lanes(rows, s['start'])
    late_part = lanes[-60:]                       # by then, every walk repeats itself
    low, high = min(late_part), max(late_part)
    shown = rows[:SHOWN]
    return {'lanes': lanes[:SHOWN + 1], 'calls': [r['call'] for r in shown], 'heard': [r['hears'] for r in shown], 'count': w.calls(shown),
            'end': 'swing' if low < high else 'five' if low == w.BELL else 'beside', 'low': low, 'high': high}
