"""A household moves into #10-07 of Blk B1: the model behind flat B1.1.2, the four big ideas of
computational thinking. Every number on the flat's pages is worked out here from the scenario
in make_b1_0102_data.py. Nothing on the pages is typed in by hand."""
from math import cos, pi, sin, sqrt


# ---- pattern recognition: every trip is the same -------------------------------------------
def trips(items, size):
    """Trips for items that are all alike, `size` of them to a trip. A part trip is a trip."""
    return -(-items // size)


# ---- decomposition: parts, and the parts that each one waits for ---------------------------
def alone(parts):
    """One person does every part, one after another."""
    return sum(parts.values())


def finish(parts, waits):
    """With enough hands, the minute at which each part can be finished."""
    done = {}

    def at(part):
        if part not in done:
            done[part] = parts[part] + max((at(p) for p in waits.get(part, ())), default=0)
        return done[part]

    for part in parts:
        at(part)
    return done


def together(parts, waits):
    """With enough hands, the whole job takes as long as its longest chain of waits."""
    return max(finish(parts, waits).values())


def longest_chain(parts, waits):
    """The parts of that longest chain, first to last."""
    done = finish(parts, waits)
    part = max(done, key=done.get)
    chain = [part]
    while waits.get(part):
        part = max(waits[part], key=done.get)
        chain.insert(0, part)
    return chain


def halved(parts, part):
    """The same parts, with one of them done in half the time."""
    return {**parts, part: parts[part] // 2}


# ---- algorithmic design: the printed steps for loading the trolley -------------------------
def as_they_come(row, limit):
    """The steps on the page. A box goes on if the load stays within the plate. Otherwise the
    trip is sent up and a new trip starts with this box. Returns one record for each box, and
    the number of trips with the last one."""
    records, load, sent = [], 0, 0
    for box in row:
        before = load
        fits = load + box <= limit
        if fits:
            load += box
        else:
            sent += 1
            load = box
        records.append({"box": box, "before": before, "fits": fits, "sent": sent, "after": load})
    return records, sent + (1 if row else 0)


def fewest(row, limit):
    """The fewest trips for these boxes, found by trying every way to share them out.
    The row is short, so the search is quick. Returns the trips, heaviest box first."""
    boxes = sorted(row, reverse=True)
    best = [None]

    def place(i, loads):
        if best[0] is not None and len(loads) >= len(best[0]):
            return
        if i == len(boxes):
            best[0] = [list(trip) for trip in loads]
            return
        tried = set()
        for trip in loads:
            if sum(trip) + boxes[i] <= limit and sum(trip) not in tried:
                tried.add(sum(trip))
                trip.append(boxes[i])
                place(i + 1, loads)
                trip.pop()
        loads.append([boxes[i]])
        place(i + 1, loads)
        loads.pop()

    place(0, [])
    return best[0]


def at_least(row, limit):
    """No loading can take fewer trips than this: the total weight needs so many full plates."""
    return -(-sum(row) // limit)


# ---- abstraction: three models of one lift --------------------------------------------------
def longest_line(room):
    """The longest straight line inside a room of (width, depth, height): corner to far corner."""
    return sqrt(sum(side * side for side in room))


def by_height(length, room):
    """Model 1 keeps one number of the lift: its height."""
    return length <= room[2]


def by_longest_line(length, room):
    """Model 2 keeps the longest line, and takes the thing to be as thin as a line."""
    return length <= longest_line(room)


def sticks_out(thing, room, step=3):
    """Model 3 keeps all three sizes of the thing too. The thing is turned in every direction,
    `step` degrees at a time, and then more finely around the best turn. Returns how far it still
    sticks out of the room at best, in metres. Zero or less means that it goes in."""
    def out(a, b, c):
        ca, sa, cb, sb, cc, sc = cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)
        turn = ((ca * cb, ca * sb * sc - sa * cc, ca * sb * cc + sa * sc),
                (sa * cb, sa * sb * sc + ca * cc, sa * sb * cc - ca * sc),
                (-sb, cb * sc, cb * cc))
        return max(sum(abs(turn[i][j]) * thing[j] for j in range(3)) - room[i] for i in range(3))

    grid = [pi * k * step / 180 for k in range(0, 180 // step)]
    best = min((out(a, b, c), a, b, c) for a in grid for b in grid for c in grid)
    width = pi * step / 180
    for _ in range(6):
        fine = [k * width / 5 for k in range(-5, 6)]
        best = min((out(best[1] + x, best[2] + y, best[3] + z), best[1] + x, best[2] + y, best[3] + z)
                   for x in fine for y in fine for z in fine)
        width /= 5
    return best[0]


# ---- pattern recognition again: 96 flats in a grid ------------------------------------------
def door(floor, unit):
    return f"#{floor:02d}-{unit:02d}"


def neighbours(floor, unit, floors, units):
    """The flats that share a ceiling, a floor or a wall with this one. Each floor is one row of flats."""
    found = []
    if floor < floors:
        found.append(("above", floor + 1, unit))
    if floor > 1:
        found.append(("below", floor - 1, unit))
    if unit > 1:
        found.append(("beside", floor, unit - 1))
    if unit < units:
        found.append(("beside", floor, unit + 1))
    return found


def with_neighbours(count, floors, units):
    """Every flat of the block that has exactly this many such neighbours."""
    return [door(f, u) for f in range(1, floors + 1) for u in range(1, units + 1)
            if len(neighbours(f, u, floors, units)) == count]
