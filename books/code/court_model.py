# What can a line at the court do? Teams join the back of a queue and leave from its front. The model tries every
# way to mix the joins and the leaves, plays evenings by the house rule "winner stays, loser joins the back", and
# counts the items that move when a list is emptied from its front.
import random


def orders(n):
    """Every order in which teams 1 to n can leave a queue that they join in the order 1 to n."""
    found = set()

    def go(next_in, queue, out):
        if len(out) == n:
            found.add(tuple(out))
            return
        if next_in <= n:
            go(next_in + 1, queue + [next_in], out)
        if queue:
            go(next_in, queue[1:], out + [queue[0]])

    go(1, [], [])
    return sorted(found)


def merges(first, second):
    """Every order in which teams can come on from two lines, when the next team may come from the front of either."""
    if not first:
        return [tuple(second)]
    if not second:
        return [tuple(first)]
    return sorted([(first[0],) + rest for rest in merges(first[1:], second)]
                  + [(second[0],) + rest for rest in merges(first, second[1:])])


def evening(teams, winners):
    """Winner stays, loser joins the back. The teams are in the order in which they came, and the first two start.
    Gives back the matches as pairs: the team that stayed on, then the team that came on."""
    queue, stays, comes = list(teams[2:]), teams[0], teams[1]
    matches = [(stays, comes)]
    for winner in winners:
        assert winner in (stays, comes), 'only a team on court can win'
        if winner == stays:
            queue.append(comes)
        else:
            queue.append(stays)
            stays = winner
        comes = queue.pop(0)
        matches.append((stays, comes))
    return matches


def sits_out(n, evenings=200, matches=60, seed=1):
    """With n teams: the numbers of matches that a team sits out between a loss and its next match, in many
    evenings with winners picked by chance. One number comes back when every loser waits the same."""
    rng, found = random.Random(seed), set()
    for _ in range(evenings):
        queue, stays, comes = list(range(2, n)), 0, 1
        played, lost = [(stays, comes)], []
        for _ in range(matches):
            winner = rng.choice((stays, comes))
            loser = comes if winner == stays else stays
            lost.append(loser)
            queue.append(loser)
            stays, comes = winner, queue.pop(0)
            played.append((stays, comes))
        for i, team in enumerate(lost):
            later = [j for j in range(i + 1, len(played)) if team in played[j]]
            if later:
                found.add(later[0] - i - 1)
    return sorted(found)


def moves_to_empty(n):
    """Items that move one place when a list of n items is emptied from its front, one item at a time."""
    places, moves = list(range(n)), 0
    while places:
        for i in range(1, len(places)):       # every item behind the front one moves up
            places[i - 1] = places[i]
            moves += 1
        places.pop()                          # the last place is given up
    return moves


def table(sizes, minutes=5):
    """For each number of teams: the matches that a loser sits out, and the wait in minutes."""
    rows = []
    for n in sizes:
        out = sits_out(n)
        assert len(out) == 1, 'losers do not all wait the same'
        rows.append({'teams': n, 'sits_out': out[0], 'minutes': out[0] * minutes})
    return rows


if __name__ == '__main__':
    for n in range(1, 6):
        print(n, 'teams in one line:', len(orders(n)), 'order of coming on')
    print('Red, Blue in one line and Green in another:', len(merges(('Red', 'Blue'), ('Green',))), 'orders')
    for row in table((3, 4, 5, 6, 8, 12)):
        print(row['teams'], 'teams: a loser sits out', row['sits_out'], 'matches, which is', row['minutes'], 'minutes')
    print('emptying a list of 1,000 from the front moves', f'{moves_to_empty(1000):,}', 'items')
