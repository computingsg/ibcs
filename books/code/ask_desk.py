# The desk of the telematch: one table that takes every request of eight teams, knows the store, keeps the list and
# hands things out. Flat A1.3.1 sets it beside an operating system, and its numbers come from these functions.
#
#   lessons(askers, kinds)   what must be learnt when everybody fetches alone, and when there is a desk
#   Store(good)              the shelf, and the desk's list of what should lie on it
#   turns, queue, parts      three ways in which several programs can share one thing


def lessons(askers, kinds):
    """One lesson teaches one person, or one app, one kind of thing.
    Alone: everybody learns every kind. With a desk: the desk learns every kind, everybody else learns how to ask it."""
    return dict(alone=askers * kinds, desk=kinds + askers)


def one_more_kind(askers):
    """A new kind of thing comes into the store, or an old one gets a new lock: how many must learn it?"""
    return dict(alone=askers, desk=1)


class Store:
    def __init__(self, good):
        self.on_list = self.on_shelf = good

    def ask(self, n):
        """A team asks the desk for n. The desk looks at its list and not at the shelf.
        Gives back what the desk says, and how many the team really gets."""
        if n > self.on_list:
            return False, 0
        got = min(n, self.on_shelf)
        self.on_list -= n
        self.on_shelf -= got
        return True, got

    def take(self, n):
        """Somebody with a copy of the key takes n and tells nobody."""
        assert n <= self.on_shelf
        self.on_shelf -= n

    def now(self):
        return self.on_list, self.on_shelf


def turns(needs, piece=1):
    """Each program gets a short piece, again and again, until it has had what it needs: 'ABCABCABA'."""
    left, row = dict(needs), ''
    while any(left.values()):
        for name in left:
            now = min(piece, left[name])
            row += name * now
            left[name] -= now
    return row


def queue(needs):
    """Each program finishes before the next one starts: 'AAAABBBCC'."""
    return ''.join(name * n for name, n in needs.items())


def parts(needs):
    """Each program has a piece of its own, all the time: one row for each."""
    long = sum(needs.values())
    return [name * long for name in needs]


if __name__ == '__main__':
    print('eight teams, five kinds of things:', lessons(8, 5))
    needs = dict(A=4, B=3, C=2)
    print('in turns  ', turns(needs))
    print('in a queue', queue(needs))
    print('in parts  ', parts(needs))
