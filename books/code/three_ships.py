"""One letter of six pages and three ships: the model of the problem set of A2.3.
The houses, the ships, their days and the prices are invented. What was real stands in blueprint/parties/a2-03.json.

Days are whole numbers: a ship that leaves on day 2 and needs 30 days is there on day 32.

  arrivals(ships)               {ship: the day it arrives}. ships: {ship: (the day it leaves, the days it needs)}
  by(ships, loads, day, sunk)   the pages that have arrived by the end of a day, in order. loads: {ship: its pages}
  whole(ships, loads, sunk)     the day on which the last missing page arrives, or None
  again(ships, loads)           {ship: those of its pages that were there before it came}
  arrive_if(loads, pages)       for each ship that may sink: the pages that arrive on the others
  words_a_day(words, days)      how much one voyage carries for each of its days
  by_wire(words, a_day, price)  (days, dollars) of a message by telegraph
  next_ports(ways, goal)        {port: (the next port, the days to the goal)} on the quickest way. ways: {(port, port): days}
  journey(ways, shut, news, start, goal, leaves, orders)
                                [(port, the day there)] of one messenger. Without orders, the messenger looks at the list of
                                each port, which is the old one until the news is there. With orders, the ports are fixed.
                                A journey that comes to the closed way ends there.

A page takes its numbers from them, and this file states no answer.
  python3 books/code/three_ships.py tests them with small cases that were worked out by hand."""


# ---------- pages on ships ----------
def arrivals(ships):
    return {ship: leaves + needs for ship, (leaves, needs) in ships.items()}


def by(ships, loads, day, sunk=()):
    there = arrivals(ships)
    return sorted({page for ship in ships if ship not in sunk and there[ship] <= day for page in loads[ship]})


def whole(ships, loads, sunk=()):
    every = sorted({page for pages in loads.values() for page in pages})
    return next((day for day in sorted(arrivals(ships).values()) if by(ships, loads, day, sunk) == every), None)


def again(ships, loads):
    there = arrivals(ships)
    assert len(set(there.values())) == len(there), 'two ships on one day'
    return {ship: sorted(set(loads[ship]) & set(by(ships, loads, there[ship] - 1))) for ship in ships}


def arrive_if(loads, pages):
    """loads: {ship: its pages}, or a list with the pages of each ship."""
    loads = loads if isinstance(loads, dict) else dict(enumerate(loads))
    assert {p for load in loads.values() for p in load} == set(pages), 'a page that nobody carries'
    return {lost: sorted({p for ship, load in loads.items() if ship != lost for p in load}) for lost in loads}


# ---------- a bag and a wire ----------
def words_a_day(words, days):
    return words / days


def by_wire(words, a_day, price):
    return -(-words // a_day), words * price


# ---------- ports, lists and news ----------
def next_ports(ways, goal):
    days = {**ways, **{(b, a): n for (a, b), n in ways.items()}}
    best = {goal: (None, 0)}
    while True:
        edge = [(best[b][1] + n, a, b) for (a, b), n in days.items() if b in best and a not in best]
        if not edge:
            return best
        total, port, onward = min(edge)
        assert sum(1 for t, a, b in edge if (t, a) == (total, port)) == 1, 'two ways are equally quick'
        best[port] = (onward, total)


def journey(ways, shut, news, start, goal, leaves, orders=None):
    """shut: the way that is closed from day 0. news: {port: the day on which its list is the new one}."""
    days = {**ways, **{(b, a): n for (a, b), n in ways.items()}}
    old, new = next_ports(ways, goal), next_ports({w: n for w, n in ways.items() if w != shut}, goal)
    way, port, day = [(start, leaves)], start, leaves
    fixed = iter(orders or ())
    while port != goal:
        onward = next(fixed) if orders else (new if day >= news[port] else old)[port][0]
        if {port, onward} == set(shut):
            return way                                           # the way is closed: the journey ends here
        day += days[port, onward]
        port = onward
        way.append((port, day))
    return way


if __name__ == '__main__':
    ships, loads = {'P': (1, 9), 'Q': (2, 4)}, {'P': [1, 2], 'Q': [2, 3]}
    assert arrivals(ships) == {'P': 10, 'Q': 6}
    assert by(ships, loads, 5) == [] and by(ships, loads, 6) == [2, 3] and by(ships, loads, 10) == [1, 2, 3] and by(ships, loads, 10, sunk=['Q']) == [1, 2]
    assert whole(ships, loads) == 10 and whole(ships, loads, sunk=['P']) is None and again(ships, loads) == {'P': [2], 'Q': []}
    assert arrive_if([[1], [2]], [1, 2]) == {0: [2], 1: [1]} and arrive_if([[1, 2], [2, 1]], [1, 2]) == {0: [1, 2], 1: [1, 2]}
    assert words_a_day(100, 8) == 12.5 and by_wire(100, 30, 2) == (4, 200) and by_wire(90, 30, 1) == (3, 90)
    small = {('A', 'B'): 2, ('B', 'D'): 2, ('A', 'C'): 3, ('C', 'D'): 4, ('B', 'C'): 3}
    assert next_ports(small, 'D') == {'D': (None, 0), 'B': ('D', 2), 'A': ('B', 4), 'C': ('D', 4)}
    told = {'B': 0, 'A': 6, 'C': 9}                              # the way from B to D is closed on day 0
    assert journey(small, ('B', 'D'), told, 'A', 'D', 1) == [('A', 1), ('B', 3), ('C', 6), ('D', 10)]
    assert journey(small, ('B', 'D'), told, 'A', 'D', 6) == [('A', 6), ('C', 9), ('D', 13)]
    assert journey(small, ('B', 'D'), told, 'A', 'D', 1, orders=['B', 'D']) == [('A', 1), ('B', 3)]
    print('three_ships.py: every test passed')
