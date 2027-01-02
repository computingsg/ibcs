# The hash tables of flat B4.1.6. The pages print the lines between "printed: name" and "printed: end" as they stand
# here. The classes of HashTable.java do the same in Java. make_b4_0106_data.py runs both.
# Two methods of the pages have a gap, which the learner fills: grow() in both languages, and the Java of get() with
# chaining. They stand in make_b4_0106_data.py with their gaps, and not here.


# printed: entry
class Entry:
    def __init__(self, key, value):
        self.key = key
        self.value = value
# printed: end


class Table:
    """Linear probing: one entry to a slot."""

    # printed: table
    def __init__(self, size):
        self.size = size
        self.slots = [None] * size

    def home(self, key):
        return key % self.size
    # printed: end

    # printed: put
    def put(self, key, value):
        i = self.home(key)
        while self.slots[i] is not None:
            if self.slots[i].key == key:
                self.slots[i].value = value
                return
            i = (i + 1) % self.size
        self.slots[i] = Entry(key, value)
    # printed: end

    # printed: get
    def get(self, key):
        i = self.home(key)
        while self.slots[i] is not None:
            if self.slots[i].key == key:
                return self.slots[i].value
            i = (i + 1) % self.size
        return None
    # printed: end


class Node:
    """One entry in the list of a slot."""

    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.next = None


class ListTable:
    """Chaining: a slot holds the first node of a list, or None. A new entry goes to the end of its list."""

    def __init__(self, size):
        self.size = size
        self.slots = [None] * size

    def home(self, key):
        return key % self.size

    def put(self, key, value):
        i = self.home(key)
        last = None
        here = self.slots[i]
        while here is not None:
            if here.key == key:
                here.value = value
                return
            last = here
            here = here.next
        if last is None:
            self.slots[i] = Node(key, value)
        else:
            last.next = Node(key, value)

    # printed: list_get
    def get(self, key):
        here = self.slots[self.home(key)]
        while here is not None:
            if here.key == key:
                return here.value
            here = here.next
        return None
    # printed: end


class WordTable(Table):
    """A table whose keys are words in small letters."""

    # printed: word_home
    def home(self, word):
        h = 0
        for c in word:
            h = 2 * h + (ord(c) - 96)
            h = h % self.size
        return h
    # printed: end
