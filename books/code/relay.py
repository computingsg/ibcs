"""The water relay of flat A1.1.6, played whistle by whistle.

A lane has stations in a row. At each station stands one player, or more. A bucket is worked on at a station for as many
whistles as the station needs. It moves on when the next station has a free player. Until then it stays where it is, and
the bucket behind it cannot come in. Two things can happen on the way:

  a wait     the card of a bucket needs the mark of an earlier bucket. The card can be read only after that mark went
             on the board, at an earlier whistle
  a branch   the card of a bucket sends the lane to another row of buckets. This is known when the bucket is poured.
             The buckets behind it are poured out, and the other row is filled from the next whistle on

In a processor the stations are the stages fetch, decode, execute and write-back, a bucket is an instruction, and a
whistle is a clock cycle.   python3 books/code/relay.py plays the worked example."""

GAME = ('fill', 'read', 'pour', 'chalk')
CHIP = ('fetch', 'decode', 'execute', 'write-back')
READ, POUR = 1, 2
WAIT, OUT = '.', 'x'


class Bucket:
    def __init__(self, name):
        self.name, self.place, self.left, self.done, self.cells = name, None, 0, None, {}

    def as_row(self):
        return {'name': self.name, 'cells': {str(w): c for w, c in self.cells.items()}, 'done': self.done}


def play(row, lengths=(1, 1, 1, 1), players=None, needs=None, branch=None, other=(), lanes=1, taps=None):
    """Plays one lane, or several lanes that share their taps, and returns the buckets in the order in which they were filled.

    row      the names of the buckets, in the order of the row. With several lanes: one such list for each lane
    lengths  whistles at each station      players  players at each station
    needs    {bucket: [buckets whose marks its card needs]}
    branch   the name of the bucket whose card sends the lane to the row `other`
    taps     buckets that can be filled in one whistle by all lanes together. None: every lane has a tap of its own
    """
    players, needs = players or (1,) * len(lengths), needs or {}
    rows = [list(r) for r in row] if lanes > 1 else [list(row)]
    last, marks, everyone = len(lengths) - 1, {}, []
    court = [[] for _ in range(lanes)]
    whistle, first = 0, 0
    while any(rows) or any(court):
        whistle += 1
        assert whistle < 10000, 'the relay never ends'
        # 1 The buckets move, the front one first, so that the place it leaves is free for the next
        for lane in court:
            for b in list(lane):
                if b.left > 0:
                    continue
                if b.place == last:
                    lane.remove(b)
                    continue
                there = b.place + 1
                busy = sum(1 for other_b in lane if other_b.place == there) >= players[there]
                unread = there == READ and any(marks.get(n, whistle) >= whistle for n in needs.get(b.name, ()))
                if not busy and not unread:
                    b.place, b.left = there, lengths[there]
        # 2 New buckets are filled, and the lanes take turns to be the first at the tap
        filled, start = 0, first
        for k in range(lanes):
            i = (start + k) % lanes
            while rows[i] and sum(1 for b in court[i] if b.place == 0) < players[0] and (taps is None or filled < taps):
                b = Bucket(rows[i].pop(0))
                b.place, b.left = 0, lengths[0]
                court[i].append(b)
                everyone.append(b)
                filled += 1
                if taps is not None:
                    first = (i + 1) % lanes
        # 3 The whistle: every bucket is worked on, or it waits
        for lane_no, lane in enumerate(court):
            turned = False
            for b in list(lane):
                b.cells[whistle] = b.place if b.left > 0 else WAIT
                b.left = max(0, b.left - 1)
                if b.place == last and b.left == 0:
                    b.done = marks[b.name] = whistle
                if b.name == branch and b.place == POUR and b.left == 0:
                    turned = True
            if turned:
                behind = lane[[b.name for b in lane].index(branch) + 1:]
                for b in behind:
                    b.cells[whistle + 1] = OUT
                    lane.remove(b)
                rows[lane_no] = list(other)
        court = [[b for b in lane if b.done is None] for lane in court]
    return everyone


def end(buckets):
    """The whistle at which the last mark goes on the board."""
    return max(b.done for b in buckets if b.done)


def one_at_a_time(n, lengths=(1, 1, 1, 1)):
    """Nobody is filled before the bucket in front is done."""
    return n * sum(lengths)


def rows_of(buckets):
    return [b.as_row() for b in buckets]


def show(buckets, letters='FRPC'):
    wide = max(max(b.cells) for b in buckets)
    lines = ['       ' + ''.join(f'{w:3}' for w in range(1, wide + 1))]
    for b in buckets:
        lines.append(f'{str(b.name):6} ' + ''.join(f'{(letters[c] if isinstance(c, int) else c):>3}' if c is not None else '   '
                                                   for c in (b.cells.get(w) for w in range(1, wide + 1))) + (f'   done at {b.done}' if b.done else '   poured out'))
    return '\n'.join(lines)


if __name__ == '__main__':
    print(show(play(range(1, 7))))
