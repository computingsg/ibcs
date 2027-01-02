"""Lost on the way, played by the book's own model of cards and ticks (code/cards.py): it carries one card or one tick after
the other. site/labs/a2-0104.js works out the minute at which each card goes from what was lost before it."""
import cards

N = 6


def run(s):
    gone = [f'card {i}' for i in range(1, N + 1) if s['cards'][i - 1]]
    if s['rule'] == 'A':
        log = cards.with_ticks(N, gone + [f'tick {i}' for i in range(1, N + 1) if s['ticks'][i - 1]])
    else:
        log = cards.without_ticks(N, gone)
    last = [x.lands for x in log if x.kind == 'card' and x.no == N and x.lands is not None]
    return {'steps': [[x.leaves, x.kind, x.no, int(x.lands is not None)] for x in log], 'there': min(last) if last else None,
            'came': log.came(), 'has': len(log.different()), 'cards': log.carried('card'), 'ticks': log.carried('tick')}
