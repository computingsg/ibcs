"""The shop of the problem set of B4.1 (Blk 6, Level 3): a dry cleaner's with a rail that runs in a ring.

Each piece of clothing goes into several structures at once: on a hook of the rail (a circular linked list), into a table
by the number of its slip (a hash table with linear probing), into a tree by the hour when it is due (a binary search
tree), and its slip into sets. The pages print the lines between "printed: name" and "printed: end" as they stand here.
DryCleaner.java has the same shop in Java, and make_b4_01_party_data.py runs both.

Questions 4 and 5 ask what is wrong in `collect` and in `free_hook`. Both stand here as the pages print them, so this file
does not mend them.

    python3 books/code/dry_cleaner.py      shows the shop at noon"""
from hash_table import Entry, Table


class Piece:
    def __init__(self, slip, hour, what):
        self.slip = slip
        self.hour = hour                        # 414 is day 4 of the week, 14.00
        self.what = what
        self.hook = None


class Hook:
    def __init__(self, number):
        self.number = number
        self.piece = None
        self.next = None


class SlipTable(Table):
    """The table of flat B4.1.6, which finds a piece by its slip. A slot whose entry was taken out keeps a mark."""

    def remove(self, slip):
        i = self.home(slip)
        while self.slots[i] is not None:
            if self.slots[i].key == slip:
                self.slots[i] = Entry(None, None)
                return
            i = (i + 1) % self.size


class Hour:
    """A node of the tree: an hour, and the slip of the piece that is due then."""

    def __init__(self, key, slip):
        self.key = key
        self.slip = slip
        self.left = None
        self.right = None


class Hours:
    """A binary search tree that does not balance itself."""

    def __init__(self):
        self.root = None

    def insert(self, hour, slip):
        parent = None
        here = self.root
        while here is not None:
            parent = here
            here = here.left if hour < here.key else here.right
        node = Hour(hour, slip)
        if parent is None:
            self.root = node
        elif hour < parent.key:
            parent.left = node
        else:
            parent.right = node

    def remove(self, hour):
        self.root = self._without(self.root, hour)

    def _without(self, here, hour):
        if here is None:
            return None
        if hour < here.key:
            here.left = self._without(here.left, hour)
        elif hour > here.key:
            here.right = self._without(here.right, hour)
        elif here.left is None:
            return here.right
        elif here.right is None:
            return here.left
        else:
            low = here.right
            while low.left is not None:
                low = low.left
            here.key, here.slip = low.key, low.slip
            here.right = self._without(here.right, low.key)
        return here

    def after(self, hour):
        """The slip that belongs to the first hour after this one, or None."""
        best = None
        here = self.root
        while here is not None:
            if here.key > hour:
                best = here
                here = here.left
            else:
                here = here.right
        return None if best is None else best.slip


class Shop:
    def __init__(self, hooks=12, slots=10):
        rail = [Hook(n) for n in range(1, hooks + 1)]
        for hook, following in zip(rail, rail[1:] + rail[:1]):
            hook.next = following
        self.counter = rail[0]                  # the hook that is at the counter now
        self.table = SlipTable(slots)
        self.hours = Hours()
        self.ready = set()
        self.paid = set()

    def step(self):
        """One step of the motor."""
        self.counter = self.counter.next

    def free_hook(self):
        # printed: free_hook
        here = self.counter
        while here.piece is not None:
            here = here.next
        return here
        # printed: end

    def take_in(self, piece):
        hook = self.free_hook()
        while self.counter is not hook:
            self.step()
        hook.piece = piece
        piece.hook = hook
        self.table.put(piece.slip, piece)
        self.hours.insert(piece.hour, piece.slip)

    def where(self, slip):
        piece = self.table.get(slip)
        return None if piece is None else piece.hook.number

    def next_due(self, hour):
        return self.hours.after(hour)

    def collect(self, slip):
        """Hands over a piece that is ready and paid."""
        # printed: collect
        piece = self.table.get(slip)
        piece.hook.piece = None
        self.table.remove(slip)
        self.ready.remove(slip)
        self.paid.remove(slip)
        return piece
        # printed: end


if __name__ == '__main__':
    from make_b4_01_party_data import at_noon
    shop = at_noon()
    hook = shop.counter
    while True:
        print('hook', hook.number, 'free' if hook.piece is None else (hook.piece.slip, hook.piece.hour, hook.piece.what))
        hook = hook.next
        if hook is shop.counter:
            break
    print('table', [None if e is None else e.key for e in shop.table.slots])
