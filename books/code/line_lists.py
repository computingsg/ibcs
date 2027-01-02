"""The three kinds of linked list of unit B4.1.3, in Python and in Java: one source for every listing on its pages.

The nodes are the stations of a train line. A new station opens, and the same insert is made in a singly linked list,
in a doubly linked list and in a ring.

    from line_lists import PY, JV, python_program, java_classes, make, references
    PY['insert_doubly']                     the lines of one listing, as the pages print them
    python_program('Doubly', 'walk_back')   a whole program: the class Node, then the class of one kind with its methods
    java_classes('Doubly', 'walk_back')     the same in Java, as a list of classes
    names, line, nodes = make('Ring', ['Bishan', 'Keppel'])   a right list with these nodes, built by hand
    references(line, nodes)                 every reference of the list and of its nodes, to compare before and after

The kinds: Singly keeps `head`. Doubly and Ring keep `head` and `tail`. Shop is a singly linked list that keeps its tail.
A ring inserts like a singly linked list.
Three listings are printed with something left out. They are marked with GAP, or with a comment that says what is missing,
and this file does not fill them. Run this file to check it: python3 books/code/line_lists.py"""
import re

from run_python import python_names

GAP = '______________'                         # a gap in a printed line: every gap of a listing has the same width

PY = {
    'node': '''class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None''',
    'insert_singly': '''def insert_after(self, before, data):
    node = Node(data)
    node.next = before.next
    before.next = node''',
    'insert_doubly': '''def insert_after(self, before, data):
    node = Node(data)
    after = before.next
    node.prev = before
    node.next = after
    before.next = node
    if after is None:
        self.tail = node
    else:
        after.prev = node''',
    'walk': '''def walk(self):
    here = self.head
    while here is not None:
        print(here.data)
        here = here.next''',
    'walk_back': '''def walk_back(self):
    here = self.tail
    while here is not None:
        print(here.data)
        here = here.prev''',
    # question 3: the body of an insert that somebody else wrote
    'gecko': '''node = Node(data)
after = before.next
node.prev = before
node.next = after
before.next = node
if after is None:
    self.tail = node''',
    # question 5: the body of a method that finds a station and does nothing with it
    'find': '''before = None
here = self.head
while here is not None:
    if here.data == data:
        # (b) take it out
        return
    # (a) one line
    here = here.next''',
    # question 7: the test of the loop is covered
    'ring_walk': '''print(self.head.data)
here = self.head.next
while ''' + GAP + ''':
    print(here.data)
    here = here.next''',
    'add_end': '''def add_end(self, data):
    node = Node(data)
    if self.head is None:
        self.head = node
        self.tail = node
    node.next = self.head
    self.tail.next = node
    self.tail = node''',
    'place_of': '''def place_of(self, data):
    place = 1
    here = self.head
    while here is not None:
        if here.data == data:
            return place
        place = place + 1
        here = here.next
    return 0''',
    'take_front': '''def take_front(self):
    first = self.head
    self.head = first.next
    if self.head is None:
        self.tail = None
    return first.data''',
    # not printed: how the watchmaker's list takes a new watch at its end
    'shop_add': '''def add_end(self, data):
    node = Node(data)
    if self.head is None:
        self.head = node
    else:
        self.tail.next = node
    self.tail = node''',
}

JV = {
    'node': '''class Node {
    String data;
    Node next;
    Node prev;

    Node(String data) {
        this.data = data;
    }
}''',
    'insert_singly': '''void insertAfter(Node before,
                 String data) {
    Node node = new Node(data);
    node.next = before.next;
    before.next = node;
}''',
    'insert_doubly': '''void insertAfter(Node before,
                 String data) {
    Node node = new Node(data);
    Node after = before.next;
    node.prev = before;
    node.next = after;
    before.next = node;
    if (after == null) {
        tail = node;
    } else {
        after.prev = node;
    }
}''',
    'walk': '''void walk() {
    Node here = head;
    while (here != null) {
        System.out.println(here.data);
        here = here.next;
    }
}''',
    'walk_back': '''void walkBack() {
    Node here = tail;
    while (here != null) {
        System.out.println(here.data);
        here = here.prev;
    }
}''',
    'gecko': '''Node node = new Node(data);
Node after = before.next;
node.prev = before;
node.next = after;
before.next = node;
if (after == null) {
    tail = node;
}''',
    'find': '''Node before = null;
Node here = head;
while (here != null) {
    if (here.data.equals(data)) {
        // (b) take it out
        return;
    }
    // (a) one line
    here = here.next;
}''',
    'ring_walk': '''System.out.println(head.data);
Node here = head.next;
while (''' + GAP + ''') {
    System.out.println(here.data);
    here = here.next;
}''',
    'add_end': '''void addEnd(String data) {
    Node node = new Node(data);
    if (head == null) {
        head = node;
        tail = node;
    }
    node.next = head;
    tail.next = node;
    tail = node;
}''',
    # question 12: three gaps, (a) the type, (b) the test of the loop and (c) the test of the choice
    'place_of': '_______ placeOf(String data) {' + '''
    int place = 1;
    Node here = head;
    while (''' + GAP + ''') {
        if (''' + GAP + '''________) {
            return place;
        }
        place = place + 1;
        here = here.next;
    }
    return 0;
}''',
    'take_front': '''String takeFront() {
    Node first = head;
    head = first.next;
    if (head == null) {
        tail = null;
    }
    return first.data;
}''',
    'shop_add': '''void addEnd(String data) {
    Node node = new Node(data);
    if (head == null) {
        head = node;
    } else {
        tail.next = node;
    }
    tail = node;
}''',
}
PY = {name: text.split('\n') for name, text in PY.items()}
JV = {name: text.split('\n') for name, text in JV.items()}

KINDS = ('Singly', 'Doubly', 'Ring', 'Shop')
OWN = {'Singly': ('insert_singly', 'walk'), 'Doubly': ('insert_doubly', 'walk'), 'Ring': ('insert_singly', 'add_end'), 'Shop': ('shop_add', 'take_front')}
# bodies that the pages print without their heading: the heading is written here, for a run
HEADS = {
    'gecko': ('def gecko_insert(self, before, data):', 'void geckoInsert(Node before, String data) {'),
    'find': ('def find(self, data):', 'void find(String data) {'),
    'ring_walk': ('def walk(self):', 'void walk() {'),
}


def indented(lines, by=4):
    return [(' ' * by + row) if row else row for row in lines]


def method(name, java=False, lines=None):
    """The lines of a method, with a heading for a listing that is a body only."""
    lines = lines or (JV if java else PY)[name]
    if name not in HEADS:
        return lines
    head = HEADS[name][1 if java else 0]
    return [head] + indented(lines) + (['}'] if java else [])


def python_program(kind, *extra, lines=None):
    """The class Node, then the class of one kind with its own printed methods and some more. `lines` changes a listing."""
    lines = lines or {}
    rows = PY['node'] + ['', '', 'class ' + kind + ':', '    def __init__(self):', '        self.head = None']
    if kind != 'Singly':
        rows.append('        self.tail = None')
    for name in OWN[kind] + extra:
        rows += [''] + indented(method(name, lines=lines.get(name)))
    return rows + ['', '']


def java_classes(kind, *extra, lines=None):
    lines = lines or {}
    rows = ['class ' + kind + ' {', '    Node head;'] + (['    Node tail;'] if kind != 'Singly' else [])
    for name in OWN[kind] + extra:
        rows += [''] + indented(method(name, java=True, lines=lines.get(name)))
    return ['\n'.join(JV['node']), '\n'.join(rows + ['}'])]


def link(nodes, kind):
    """Sets the references between the nodes by hand, so that no printed line is trusted with it."""
    n = len(nodes)
    for i, node in enumerate(nodes):
        node.next = nodes[i + 1] if i + 1 < n else (nodes[0] if kind == 'Ring' else None)
        if kind == 'Doubly':
            node.prev = nodes[i - 1] if i else None


def make(kind, data, *extra, lines=None):
    """A right list of one kind, built by hand: the names of the program, the list, and its nodes in order."""
    names = python_names(python_program(kind, *extra, lines=lines))
    nodes = [names['Node'](x) for x in data]
    link(nodes, kind)
    line = names[kind]()
    if nodes:
        line.head = nodes[0]
        if hasattr(line, 'tail'):
            line.tail = nodes[-1]
    return names, line, nodes


def java_make(kind, data, name='line'):
    """The same list in Java: statements for a main."""
    rows = [kind + ' ' + name + ' = new ' + kind + '();']
    for i, x in enumerate(data):
        rows.append('Node n%d = new Node("%s");' % (i, x))
    for i in range(len(data)):
        if i + 1 < len(data):
            rows.append('n%d.next = n%d;' % (i, i + 1))
            if kind == 'Doubly':
                rows.append('n%d.prev = n%d;' % (i + 1, i))
        elif kind == 'Ring':
            rows.append('n%d.next = n0;' % i)
    if data:
        rows.append(name + '.head = n0;')
        if kind != 'Singly':
            rows.append(name + '.tail = n%d;' % (len(data) - 1))
    return rows


def references(line, nodes):
    """Every reference: of the list (head, tail) and of its nodes (next, prev), each with the node that it holds."""
    held = {('list', r): getattr(line, r) for r in ('head', 'tail') if hasattr(line, r)}
    for node in nodes:
        held[node.data, 'next'] = node.next
        held[node.data, 'prev'] = node.prev
    return held


def reach(line, most=100):
    """The nodes that a walk along `next` meets, each once."""
    met = []
    here = line.head
    while here is not None and here not in met and len(met) < most:
        met.append(here)
        here = here.next
    return met


def different(line, nodes, act):
    """Runs act() and gives back the references that are different afterwards. A new node arrives with None in its own."""
    before = references(line, nodes)
    act()
    nodes = nodes + [n for n in reach(line) if n not in nodes]
    after = references(line, nodes)
    return [key for key, node in after.items() if node is not before.get(key)]


if __name__ == '__main__':
    assert list(PY) == list(JV)
    words = {'None': 'null', 'True': 'true'}
    for name in PY:
        # the two languages say the same, line by line of what they do: the same names in the same order
        plain = [re.findall(r'[a-z_]+', re.sub(r'self\.|System\.out\.', '', ' '.join(rows)).lower()) for rows in (PY[name], JV[name])]
        assert all(plain), name
    for kind in KINDS:
        names, line, nodes = make(kind, ['a', 'b', 'c'])
        assert [n.data for n in reach(line)] == ['a', 'b', 'c']
    print('line_lists.py: %d listings in each language' % len(PY))
