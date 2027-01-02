"""Six tables in six estates pass each other's letters on. No table knows the whole way. Each one has a list that says, for
every other table, to whom it gives a letter next. This is how routers work, with minutes on foot in place of costs.
Flat A2.3.4. Nothing here states an answer: run it and look.   python3 books/code/six_tables.py"""
import heapq
import ipaddress

# the minutes on foot between two tables that are next to each other
WAYS = {('Clock', 'Mural'): 3, ('Clock', 'Pond'): 1, ('Clock', 'Bridge'): 7, ('Mural', 'Bridge'): 2,
        ('Pond', 'Fern'): 5, ('Bridge', 'Fern'): 2, ('Bridge', 'Kite'): 2, ('Fern', 'Kite'): 2}
# the exam's network: four fire stations and a control room, with the costs of the lines
FIRE = {('A', 'B'): 2, ('B', 'H'): 4, ('A', 'C'): 4, ('C', 'H'): 6, ('C', 'D'): 1, ('D', 'H'): 2}


def near(ways, table):
    """The tables beside this one, and how far they are."""
    return {(b if a == table else a): cost for (a, b), cost in ways.items() if table in (a, b)}


def tables(ways):
    return list(dict.fromkeys(t for way in ways for t in way))


def without(ways, *closed):
    """The same map with some ways closed."""
    return {way: cost for way, cost in ways.items() if way not in closed and way[::-1] not in closed}


def best_list(ways, start):
    """The list of one table: for every other table (whom it gives the letter to, the cost of the whole way)."""
    done, line = {}, [(0, start, None)]
    while line:
        cost, here, first = heapq.heappop(line)
        if here in done:
            continue
        done[here] = (first, cost)
        for other, more in near(ways, here).items():
            heapq.heappush(line, (cost + more, other, first or other))
    return {t: done[t] for t in tables(ways) if t != start and t in done}


def all_lists(ways):
    return {t: best_list(ways, t) for t in tables(ways)}


def carry(lists, start, goal, most=12):
    """Hand a letter on, and let every table look only into its own list. Gives the tables in the order in which they get it."""
    way = [start]
    while way[-1] != goal and len(way) <= most:
        way.append(lists[way[-1]][goal][0])
    return way


def steps(ways):
    """The same map for a list that counts steps and not minutes."""
    return {way: 1 for way in ways}


def heard(ways, closed):
    """The two ends of a closed way notice it at once. Then, round by round, each table tells the tables beside it."""
    known, this_round = {t: 0 for t in closed}, 0
    while len(known) < len(tables(ways)):
        this_round += 1
        for teller in [t for t in known if known[t] < this_round]:
            for other in near(ways, teller):
                known.setdefault(other, this_round)
    return known


def messages(ways, rounds):
    """Both ends of every way tell the other one what they know, in every round."""
    return 2 * len(ways) * rounds


def look_up(rows, address):
    """The line of a routing table that counts: of all lines that fit, the one with the most fixed bits."""
    fits = [(ipaddress.ip_network(r).prefixlen, to) for r, to in rows if ipaddress.ip_address(address) in ipaddress.ip_network(r)]
    return max(fits)[1] if fits else None


if __name__ == '__main__':
    for name, ways in (('a normal evening', WAYS), ('the way from the Mural to the Bridge is closed', without(WAYS, ('Mural', 'Bridge')))):
        print(name)
        for table, its_list in all_lists(ways).items():
            print('  list of the', table + ':', ', '.join(f'{goal}: {to} {cost}' for goal, (to, cost) in its_list.items()))
