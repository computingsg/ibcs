/* B4 Abstract data types: Star Observatory (all HL) */
const JB = (classes, main) => `${classes ? classes + '\n\n' : ''}public class Main {\n    public static void main(String[] args) {\n${main}\n    }\n}`;

CASE('B4.1.1', [
  story(`<p>At the Star Observatory, Mira meets the head astronomer, now a grown-up colleague. “We store millions of stars. Some questions need the brightest star fast, others need every star in order, others need ‘have we seen this one before?’ The trick is choosing the right <b>abstract data type</b> for each question.”</p>`),
  `<p>An <span class="keyterm">abstract data type (ADT)</span> defines a collection of data and the <b>operations</b> allowed on it, describing <em>what</em> it does, not <em>how</em> it is implemented. A stack ADT promises push/pop/peek; it could be built with an array or a linked list underneath.</p>`,
  table(['ADT', 'Key operations', 'Typical uses'], [['List', 'insert, delete, get(i), search, size', 'Playlists, to-do lists'], ['Stack', 'push, pop, peek, isEmpty', 'Undo, call stack, parsing'], ['Queue', 'enqueue, dequeue, front, isEmpty', 'Print jobs, scheduling, buffers'], ['Set', 'add, remove, contains, union, intersection, difference', 'Unique tags, membership checks'], ['Map / dictionary (hash table)', 'put(key, value), get(key), remove(key)', 'Phone books, caches, counting'], ['Binary search tree', 'insert, search, delete, traverse', 'Sorted data with fast lookup']]),
  clue('Why abstraction pays off', `<p>Separating the <b>interface</b> (what you can do) from the <b>implementation</b> (how it’s done) means you can swap a slow implementation for a faster one without changing the code that uses it. It also makes programs easier to reason about: you think “queue”, not “array with two moving indexes”.</p>`),
  { w: 'cards', id: 'c1', title: 'Five promises every ADT makes', q: 'Think of the observatory’s request queue as you turn each card.', cards: [
    ['🎛️ Defined operations', 'An ADT comes with a fixed menu of operations and nothing else. A queue offers enqueue, dequeue, peek and isEmpty. Want to sort it or grab the item in the middle? Not on the menu. Most operations fall into three families: <b>access</b> (peek), <b>insertion</b> (enqueue) and <b>deletion</b> (dequeue).'],
    ['🌫️ Abstraction', 'You know <em>what</em> each operation does without knowing <em>how</em>. You can use a queue all day without caring whether an array or a linked list sits underneath.'],
    ['🔐 Encapsulation', 'The data inside can be touched only through the operations. Nobody can reach in and quietly move a request to the front.'],
    ['🧱 Modularity', 'Because the insides are hidden, one implementation can be swapped for another and the rest of the program never notices.'],
    ['♻️ Reusability', 'The same queue idea serves telescope requests today, print jobs tomorrow and network packets the day after.']] },
  { w: 'match', id: 'm1', title: 'What is that good for?', q: 'Those promises pay off in real projects. Match each situation to the benefit on show.', pairs: [
    ['The team replaces a slow list with a faster one and no other file needs editing', 'Easier maintenance'],
    ['A developer designs the booking logic without thinking about memory at all', 'Simpler problem-solving'],
    ['The same stack class is dropped into three different apps', 'Code reuse'],
    ['The program moves from a laptop to a phone with only the data structure rewritten', 'Portability'],
    ['Each part of the system talks to the others through a small, clear set of operations', 'Better design']],
    hint: 'Ask what the team was spared from doing.', why: 'Hiding the “how” behind a small interface is what makes each of these possible. It is the same idea as encapsulation in Object Orchard, applied to data.' },
  bit(`ADTs earn their keep when data is big or changes constantly. For 100 numbers that change twice a minute, a plain array is fine and anything fancier is showing off.`),
  { w: 'bins', id: 'b1', title: 'Choose the ADT', bins: ['Stack', 'Queue', 'Set', 'Map', 'BST'], items: [['Tracking which star IDs have already been catalogued', 2, 'You only ever ask “seen it before?”, and duplicates must not pile up.'], ['Telescope requests served in arrival order', 1, 'First come, first served.'], ['Looking up a star’s data by its catalogue code', 3, 'A key (the code) leads straight to a value (the data).'], ['Undoing the last image filter applied', 0, 'The most recent action is the first to be reversed.'], ['Listing stars in order of brightness while still inserting new ones quickly', 4, 'A BST keeps things sorted as they arrive, with fast insertion and search.']], why: 'Start from the question you will ask most often, then choose the ADT whose operations answer it fastest.' },
  { w: 'reflect', id: 'r', lp: 'thinker', q: 'Why is it useful to describe a data structure by its operations before deciding how to build it?' }
]);

CASE('B4.1.2', [
  story(`<p>The observatory’s list of “stars to observe tonight” changes constantly: new ones are added in the middle, others removed as clouds roll in. With an array, every insert means shuffling thousands of items along. Bit links stars together with glowing threads instead: “Each star just points to the next. To insert, re-tie two threads.”</p>`),
  `<p>A <span class="keyterm">linked list</span> is a dynamic, linear data structure of <b>nodes</b>. Each node stores <b>data</b> and a <b>pointer (reference)</b> to the next node. The list is accessed through a <b>head</b> pointer; the last node points to <b>null</b>.</p>`,
  table(['Operation', 'Linked list', 'Array'], [['Access the i-th item', 'O(n): follow pointers from the head', 'O(1): direct indexing'], ['Insert / delete at the head', 'O(1)', 'O(n): shift items'], ['Insert / delete in the middle (position known)', 'O(1) re-linking (O(n) to find the spot)', 'O(n) shifting'], ['Size', 'Grows and shrinks freely', 'Fixed (static) or costly resizing'], ['Memory', 'Extra pointer per node; nodes scattered in memory', 'Compact and contiguous; cache-friendly'], ['Search', 'O(n) linear only (no binary search)', 'O(log n) binary search if sorted']]),
  { w: 'linked', id: 's1', title: 'Linked list lab', type: 'singly', q: 'Insert at the head, the tail and in the middle; delete a node; search. Watch which pointers change.' },
  { w: 'multi', id: 'm1', title: 'When does a linked list win?', q: 'Select the situations where a linked list is a better choice than an array.', options: ['Frequent insertions and deletions at the front', 'Random access to the 5,000th element many times a second', 'Unknown, highly variable number of items', 'Binary searching a sorted list', 'Implementing a queue that grows and shrinks'], answers: [0, 2, 4], why: 'Linked lists shine at cheap insert/delete and flexible size. Arrays win at random access and binary search.' },
  world(`<p><b>On your own computer, right now.</b> Open Task Manager or Activity Monitor and watch processes appear and vanish many times a second. An operating system can keep that ever-changing collection as a linked list: starting a program links in a new node, closing one unlinks it, and the scheduler walks the chain to decide who runs next. Nothing needs shuffling along to make room.</p>`),
  { w: 'predict', id: 'p1', title: 'A new star at the front', q: 'The observatory holds 100,000 stars in order. A new star has to go at the very <b>front</b>. How many of the existing items must be moved if they are in an array, and how many if they are in a linked list?', options: ['About the same: a handful either way', '100,000 in the array, none in the linked list', 'None in the array, 100,000 in the linked list', '100,000 in both'], answer: 1, test: 'Insert the star',
    bars: [['Array: items shuffled along', 100000, '100,000'], ['Linked list: items moved', 0, 'none (two pointers change)']],
    why: 'An array keeps its items side by side, so making room at the front means shifting every one of them. A linked list makes a new node, points it at the old first node, and moves the head pointer. The bill arrives later: to reach the 50,000th star an array jumps straight there, and a linked list has to walk.' },
  { w: 'reflect', id: 'r', lp: 'balanced', q: 'Linked lists trade fast access for flexible size. Describe a real-world system that makes a similar trade-off.' }
]);

CASE('B4.1.3', [
  story(`<p>The observatory’s image viewer needs “next” <em>and</em> “previous” buttons. The music player in the lounge loops its playlist forever. Mira sketches three versions of the glowing-thread list: one-way, two-way and round-and-round.</p>`),
  fig(`<svg viewBox="0 0 660 260" role="img" aria-label="Singly, doubly and circular linked lists"><g font-family="Nunito" font-size="14">
  <defs><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#6366F1"/></marker></defs>
  <text x="10" y="40" font-weight="800">Singly</text>${['A', 'B', 'C'].map((v, i) => `<rect x="${100 + i * 150}" y="20" width="90" height="36" rx="8" fill="#E3E4FD" stroke="#6366F1" stroke-width="2"/><text x="${130 + i * 150}" y="44" text-anchor="middle" font-weight="800">${v}</text><line x1="${160 + i * 150}" y1="20" x2="${160 + i * 150}" y2="56" stroke="#6366F1"/><line x1="${175 + i * 150}" y1="38" x2="${247 + i * 150}" y2="38" stroke="#6366F1" stroke-width="2" marker-end="url(#la)"/>`).join('')}<text x="560" y="44">null</text>
  <text x="10" y="125" font-weight="800">Doubly</text>${['A', 'B', 'C'].map((v, i) => `<rect x="${100 + i * 150}" y="105" width="100" height="36" rx="8" fill="#E3E4FD" stroke="#6366F1" stroke-width="2"/><text x="${150 + i * 150}" y="129" text-anchor="middle" font-weight="800">${v}</text>${i < 2 ? `<line x1="${200 + i * 150}" y1="116" x2="${248 + i * 150}" y2="116" stroke="#6366F1" stroke-width="2" marker-end="url(#la)"/><line x1="${250 + i * 150}" y1="132" x2="${202 + i * 150}" y2="132" stroke="#EC4899" stroke-width="2" marker-end="url(#la)"/>` : ''}`).join('')}<text x="420" y="160" font-size="12" fill="#7a7697">next → and ← prev pointers</text>
  <text x="10" y="215" font-weight="800">Circular</text>${['A', 'B', 'C'].map((v, i) => `<rect x="${100 + i * 150}" y="195" width="90" height="36" rx="8" fill="#E3E4FD" stroke="#6366F1" stroke-width="2"/><text x="${145 + i * 150}" y="219" text-anchor="middle" font-weight="800">${v}</text>${i < 2 ? `<line x1="${190 + i * 150}" y1="213" x2="${248 + i * 150}" y2="213" stroke="#6366F1" stroke-width="2" marker-end="url(#la)"/>` : ''}`).join('')}<path d="M490 213 H520 V250 H80 V213 H98" fill="none" stroke="#6366F1" stroke-width="2" marker-end="url(#la)"/></g></svg>`, 'Three flavours of linked list.'),
  table(['Type', 'Each node has', 'Pros', 'Cons', 'Use for'], [['Singly', 'data + next', 'Simple, least memory', 'Can only move forwards', 'Stacks, simple queues'], ['Doubly', 'data + next + prev', 'Move both ways; easy deletion of a given node', 'More memory, more pointers to update', 'Browser history, image viewers, undo/redo'], ['Circular', 'last node points back to the first', 'Endless looping, no null end', 'Careful to avoid infinite loops', 'Round-robin scheduling, playlists on repeat']]),
  { w: 'linked', id: 's1', title: 'Try all three', type: 'doubly', q: 'Switch between singly, doubly and circular. Insert and delete nodes and count how many pointers change each time.' },
  { w: 'code', id: 'c1', title: 'Build a linked list from scratch', q: 'A complete singly linked list. Run it, and trace on paper how <code>delete</code> re-ties one pointer to cut Vega out of the chain.',
    goal: 'Add two methods. <code>length()</code> counts the nodes: print <code>Length: 2</code> after the delete. <code>insert_after(target, data)</code> (Java: <code>insertAfter</code>) links a new node in just behind the target: insert Deneb after Sirius and show the list, which should read <code>Sirius -&gt; Deneb -&gt; Rigel -&gt; null</code>.', hint: 'Both methods start the same way: walk from the head with a <code>cur</code> pointer. For the insert, the order of the two re-ties is everything: first point the <b>new</b> node at whatever follows the target, and only then point the target at the new node.', learn: 'Re-tie in the wrong order and the rest of the list floats away, unreachable. Drawing the boxes and arrows before touching the code is how professionals avoid that.',
    py: `class Node:\n    def __init__(self, data):\n        self.data = data\n        self.next = None\n\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def add_front(self, data):\n        node = Node(data)\n        node.next = self.head\n        self.head = node\n\n    def append(self, data):\n        node = Node(data)\n        if not self.head:\n            self.head = node\n            return\n        cur = self.head\n        while cur.next:\n            cur = cur.next\n        cur.next = node\n\n    def delete(self, value):\n        prev, cur = None, self.head\n        while cur and cur.data != value:\n            prev, cur = cur, cur.next\n        if cur is None:\n            return\n        if prev is None:\n            self.head = cur.next\n        else:\n            prev.next = cur.next\n\n    def show(self):\n        cur, parts = self.head, []\n        while cur:\n            parts.append(cur.data)\n            cur = cur.next\n        print(" -> ".join(parts + ["null"]))\n\nstars = LinkedList()\nstars.append("Vega")\nstars.append("Rigel")\nstars.add_front("Sirius")\nstars.show()\nstars.delete("Vega")\nstars.show()`,
    java: JB(`class Node {\n    String data;\n    Node next;\n\n    Node(String data) {\n        this.data = data;\n    }\n}\n\nclass LinkedList {\n    Node head;\n\n    void addFront(String d) {\n        Node n = new Node(d);\n        n.next = head;\n        head = n;\n    }\n\n    void append(String d) {\n        Node n = new Node(d);\n        if (head == null) {\n            head = n;\n            return;\n        }\n        Node cur = head;\n        while (cur.next != null) {\n            cur = cur.next;\n        }\n        cur.next = n;\n    }\n\n    void delete(String value) {\n        Node prev = null, cur = head;\n        while (cur != null && !cur.data.equals(value)) {\n            prev = cur;\n            cur = cur.next;\n        }\n        if (cur == null) {\n            return;\n        }\n        if (prev == null) {\n            head = cur.next;\n        } else {\n            prev.next = cur.next;\n        }\n    }\n\n    void show() {\n        StringBuilder sb = new StringBuilder();\n        for (Node cur = head; cur != null; cur = cur.next) {\n            sb.append(cur.data).append(" -> ");\n        }\n        System.out.println(sb + "null");\n    }\n}`, `        LinkedList stars = new LinkedList();\n        stars.append("Vega");\n        stars.append("Rigel");\n        stars.addFront("Sirius");\n        stars.show();\n        stars.delete("Vega");\n        stars.show();`), expect: ['Length: 2', 'Sirius -> Deneb -> Rigel -> null'] },
  { w: 'code', id: 'c2', title: 'Doubly linked: the photo viewer', q: 'The image viewer needs a “previous” button, so every node carries a second pointer, <code>prev</code>. Run it: stepping forward works already.',
    py: `class Node:
    def __init__(self, data):
        self.data = data
        self.prev = None      # the extra pointer
        self.next = None

class DoublyLinkedList:
    def __init__(self):
        self.head = None
        self.tail = None

    def append(self, data):
        node = Node(data)
        if self.tail is None:
            self.head = node
        else:
            self.tail.next = node
            node.prev = self.tail
        self.tail = node

    def forward(self):
        parts, cur = [], self.head
        while cur:
            parts.append(cur.data)
            cur = cur.next
        print(" <-> ".join(parts))

    # Write backward(): start at the tail and follow prev

photos = DoublyLinkedList()
for name in ["Moon", "Mars", "Saturn"]:
    photos.append(name)
photos.forward()`,
    java: JB(`class Node {
    // prev is the extra pointer
    String data;
    Node prev, next;

    Node(String data) {
        this.data = data;
    }
}

class DoublyLinkedList {
    Node head, tail;
    void append(String d) {
        Node n = new Node(d);
        if (tail == null) {
            head = n;
        } else {
            tail.next = n;
            n.prev = tail;
        }
        tail = n;
    }

    void forward() {
        StringBuilder sb = new StringBuilder();
        for (Node cur = head; cur != null; cur = cur.next) {
            sb.append(cur.data).append(cur.next != null ? " <-> " : "");
        }
        System.out.println(sb);
    }
    // Write backward(): start at the tail and follow prev
}`, `        DoublyLinkedList photos = new DoublyLinkedList();
        for (String name : new String[]{"Moon", "Mars", "Saturn"}) {
            photos.append(name);
        }
        photos.forward();`), expect: 'Saturn <-> Mars <-> Moon',
    goal: 'Write <code>backward()</code> and call it, so the program also prints <code>Saturn &lt;-&gt; Mars &lt;-&gt; Moon</code>.', hint: 'It is <code>forward()</code> in a mirror: begin at <code>tail</code> instead of <code>head</code>, and step with <code>prev</code> instead of <code>next</code>.', learn: 'In a singly linked list, going backwards means starting again from the head every time. The price of the convenience: one more pointer per node to store, and one more to keep correct on every insert and delete.' },
  { w: 'code', id: 'c3', title: 'Circular: whose turn at the telescope?', q: 'Three astronomers share one telescope, turn after turn, round and round. A circular list has no end: the last node points back to the first. Run it. Something is not quite circular yet.',
    py: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class CircularList:
    def __init__(self):
        self.head = None
        self.tail = None

    def append(self, data):
        node = Node(data)
        if self.head is None:
            self.head = node
        else:
            self.tail.next = node
        self.tail = node
        # The circle is not closed yet: the tail should point back to the head

    def take_turns(self, turns):
        names, cur = [], self.head
        for t in range(turns):
            if cur is None:
                names.append("(fell off the end!)")
                break
            names.append(cur.data)
            cur = cur.next
        print(" ".join(names))

rota = CircularList()
for name in ["Ana", "Ben", "Chi"]:
    rota.append(name)
rota.take_turns(5)`,
    java: JB(`class Node {
    String data;
    Node next;

    Node(String data) {
        this.data = data;
    }
}

class CircularList {
    Node head, tail;
    void append(String d) {
        Node n = new Node(d);
        if (head == null) {
            head = n;
        } else {
            tail.next = n;
        }
        tail = n;
        // The circle is not closed yet: the tail should point back to the head
    }

    void takeTurns(int turns) {
        StringBuilder sb = new StringBuilder();
        Node cur = head;
        for (int t = 0; t < turns; t++) {
            if (cur == null) {
                sb.append("(fell off the end!)");
                break;
            }
            sb.append(cur.data).append(" ");
            cur = cur.next;
        }
        System.out.println(sb.toString().trim());
    }
}`, `        CircularList rota = new CircularList();
        for (String name : new String[]{"Ana", "Ben", "Chi"}) {
            rota.append(name);
        }
        rota.takeTurns(5);`), expect: 'Ana Ben Chi Ana Ben',
    goal: 'Close the circle with <b>one line</b> in <code>append</code>, so five turns go <code>Ana Ben Chi Ana Ben</code>.', hint: 'After every append, the newest node is the tail. Where should the tail’s <code>next</code> point?', learn: 'One pointer turned a line into a ring. Notice the new danger too: a loop that waits for <code>null</code> would now run forever, so circular lists are walked by counting or by stopping when you are back at the head.' },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'Pointer bugs (losing the rest of the list!) are easy to make. What drawing or checking habit will you use to avoid them?' }
]);

CASE('B4.1.4', [
  story(`<p>The star catalogue must stay sorted by brightness, accept new discoveries every night, and answer “is magnitude 4.2 in here?” instantly. A sorted array is fast to search but slow to insert; a linked list is the opposite. Bit draws a tree: “Smaller to the left, bigger to the right. Best of both worlds, if we keep it balanced.”</p>`),
  `<p>A <span class="keyterm">binary search tree (BST)</span> is a binary tree (each node has at most two children) where, for every node, all values in the <b>left subtree are smaller</b> and all values in the <b>right subtree are larger</b>.</p>`,
  terms([['Root', 'The top node.'], ['Parent / child', 'A node and the nodes directly below it.'], ['Leaf', 'A node with no children.'], ['Subtree', 'A node and all its descendants.'], ['Height', 'Number of edges on the longest path from the root to a leaf.'], ['Balanced tree', 'Left and right subtrees have similar heights, giving O(log n) operations. An unbalanced tree can degrade to a “linked list”: O(n).']]),
  { w: 'bst', id: 's1', title: 'BST lab', q: 'Insert and search values. Watch the path taken. Then try inserting 10, 20, 30, 40, 50 in order into an empty tree: what shape do you get?' },
  table(['Traversal', 'Order', 'Result for the tree 50, 30, 70, 20, 40, 60, 80'], [['In-order', 'left, node, right', '20 30 40 50 60 70 80 (sorted!)'], ['Pre-order', 'node, left, right', '50 30 20 40 70 60 80 (copying a tree)'], ['Post-order', 'left, right, node', '20 40 30 60 80 70 50 (deleting a tree)']]),
  { w: 'fill', id: 'f1', title: 'Traverse it yourself', q: 'Insert 8, 3, 10, 1, 6, 14 (in that order) into an empty BST. Write traversals with spaces between values.', blanks: [['In-order', '1 3 6 8 10 14'], ['Pre-order', '8 3 1 6 10 14'], ['Post-order', '1 6 3 14 10 8'], ['Height of the tree', '2', 'numeric']], hint: 'Draw the tree first: 8 is the root, 3 goes left, 10 goes right, and so on.', why: 'In-order visits left, node, right, which always reads a BST out in sorted order.' },
  { w: 'fill', id: 'f2', title: 'A tree of names', q: 'BSTs are not just for numbers: text is compared alphabetically, letter by letter. Insert these observers in this order: <b>Mira, Bit, Zed, Ali, Dev, Sam</b>.', blanks: [['Who is the root?', 'Mira'], ['Who is Bit’s right child?', 'Dev'], ['Sam is the left child of…', 'Zed'], ['Which name does an in-order traversal visit first?', 'Ali']], hint: 'A name earlier in the alphabet goes left. Dev is before Mira (go left), then after Bit (go right).', why: 'Mira is the root. Bit and Ali go left; Zed goes right. Dev: left of Mira, right of Bit. Sam: right of Mira, left of Zed. In-order gives Ali, Bit, Dev, Mira, Sam, Zed: alphabetical.' },
  `<h3>Taking a node out</h3><p>Searching and inserting only ever walk <em>down</em> the tree. Deleting is fiddlier, because the hole must be filled without breaking the smaller-left, bigger-right rule. There are three cases.</p>`,
  { w: 'match', id: 'm1', title: 'Three ways to delete', q: 'Match each situation to the correct repair.', pairs: [
    ['The node is a leaf (no children)', 'Simply remove it'],
    ['The node has one child', 'Link its child directly to its parent'],
    ['The node has two children', 'Replace its value with the smallest value in its right subtree, then delete that one']],
    hint: 'The more children a node has, the more care is needed to keep everything in order.', why: 'With two children, the smallest value in the right subtree (the in-order successor) is bigger than everything on the left and smaller than everything else on the right, so it can sit in the gap without breaking the rule.' },
  { w: 'code', id: 'c1', title: 'Code a BST', q: 'A working BST of star magnitudes: insert, search and an in-order walk that reads them out sorted. Run it.',
    expect: 'Smallest: 0.9', goal: 'Add <code>find_min</code> (Java: <code>findMin</code>) that returns the smallest value <b>without</b> visiting every node, and print <code>Smallest: 0.9</code>.', hint: 'In a BST, smaller always means left. Start at the root and keep stepping left until there is no left child.', learn: 'You found the minimum by looking at just three nodes out of six. On a balanced tree of a million stars it would be about twenty. That is the ordering rule earning its keep.',
    py: `class Node:\n    def __init__(self, v):\n        self.v, self.left, self.right = v, None, None\n\ndef insert(root, v):\n    if root is None:\n        return Node(v)\n    if v < root.v:\n        root.left = insert(root.left, v)\n    else:\n        root.right = insert(root.right, v)\n    return root\n\ndef contains(root, v):\n    while root:\n        if v == root.v:\n            return True\n        root = root.left if v < root.v else root.right\n    return False\n\ndef in_order(root):\n    return in_order(root.left) + [root.v] + in_order(root.right) if root else []\n\nroot = None\nfor mag in [4.2, 1.5, 6.0, 0.9, 3.1, 5.5]:\n    root = insert(root, mag)\nprint("Sorted:", in_order(root))\nprint("Has 3.1?", contains(root, 3.1), "| Has 2.0?", contains(root, 2.0))`,
    java: JB(`class BST {\n    static class Node {\n        double v;\n        Node left, right;\n\n        Node(double v) {\n            this.v = v;\n        }\n    }\n    Node root;\n\n    void insert(double v) {\n        root = insert(root, v);\n    }\n\n    private Node insert(Node n, double v) {\n        if (n == null) {\n            return new Node(v);\n        }\n        if (v < n.v) {\n            n.left = insert(n.left, v);\n        } else {\n            n.right = insert(n.right, v);\n        }\n        return n;\n    }\n\n    boolean contains(double v) {\n        Node n = root;\n        while (n != null) {\n            if (v == n.v) {\n                return true;\n            }\n            n = v < n.v ? n.left : n.right;\n        }\n        return false;\n    }\n\n    void inOrder(Node n, StringBuilder sb) {\n        if (n == null) {\n            return;\n        }\n        inOrder(n.left, sb);\n        sb.append(n.v).append(" ");\n        inOrder(n.right, sb);\n    }\n}`, `        BST t = new BST();\n        for (double m : new double[]{4.2, 1.5, 6.0, 0.9, 3.1, 5.5}) {\n            t.insert(m);\n        }\n        StringBuilder sb = new StringBuilder();\n        t.inOrder(t.root, sb);\n        System.out.println("Sorted: " + sb.toString().trim());\n        System.out.println("Has 3.1? " + t.contains(3.1) + " | Has 2.0? " + t.contains(2.0));`) },
  { w: 'reflect', id: 'r', lp: 'inquirer', q: 'Inserting already-sorted data makes a BST lopsided. How might a tree “rebalance” itself? (Curious? Look up AVL or red-black trees.)' }
]);

CASE('B4.1.5', [
  story(`<p>Two observatories compare their discoveries. Which stars did both find? Which did only one find? Did anyone record the same star twice? Mira laughs: “This is just Venn diagrams with code. <b>Sets</b>!”</p>`),
  `<p>A <span class="keyterm">set</span> is an unordered collection of <b>unique</b> elements. Duplicates are ignored, and membership tests (“is x in the set?”) are typically very fast (O(1) on average with a hash-based set).</p>`,
  terms([['Union A ∪ B', 'Everything in A or B (or both).'], ['Intersection A ∩ B', 'Only what is in both.'], ['Difference A − B', 'In A but not in B.'], ['Subset A ⊆ B', 'Every element of A is also in B. Python <code>A.issubset(B)</code>; Java <code>B.containsAll(A)</code>'], ['Membership', '<code>x in A</code> / <code>A.contains(x)</code>'], ['Add / remove', 'Python <code>A.add(x)</code>, <code>A.discard(x)</code>; Java <code>A.add(x)</code>, <code>A.remove(x)</code>. Adding something already there changes nothing.']]),
  bit(`A Python trap: <code>{}</code> does <b>not</b> make an empty set. It makes an empty dictionary. For an empty set, write <code>set()</code>. In Java the usual set is a <code>HashSet</code> (or a <code>TreeSet</code> if you want the items kept in order).`),
  world(`<p><b>Sets behind your social feed.</b> Your friends list behaves like a set: nobody can be your friend twice. “Mutual friends” is the intersection of your set and someone else’s. “People you may know” starts from the union of your friends’ sets, minus the people you already know.</p>`),
  { w: 'sets', id: 's1', title: 'Venn lab', a: ['Vega', 'Sirius', 'Rigel', 'Altair'], b: ['Sirius', 'Betelgeuse', 'Altair', 'Polaris'], q: 'Edit the two sets of discovered stars and explore union, intersection and difference.' },
  { w: 'code', id: 'c1', title: 'Set operations in code', q: 'Two observatories, two sets of sightings. Run it. Notice that Vega was typed twice for the north and appears once.',
    expect: 'Only one: Betelgeuse Polaris Rigel Vega', goal: 'Find the stars seen by exactly <b>one</b> observatory, in either direction, and print them in alphabetical order on one line: <code>Only one: Betelgeuse Polaris Rigel Vega</code>.', hint: '“Exactly one” is everything in <em>either</em> set, minus what is in <em>both</em>. Python even has an operator for it: <code>north ^ south</code>. To print with spaces: <code>" ".join(sorted(...))</code> in Python, <code>String.join(" ", theSet)</code> in Java.', learn: 'This is called the symmetric difference. You built it from operations you already had (union minus intersection), which is how new set operations are usually made.',
    py: `north = {"Vega", "Sirius", "Rigel", "Altair", "Vega"}   # duplicate ignored\nsouth = {"Sirius", "Betelgeuse", "Altair", "Polaris"}\n\nprint("North:", sorted(north))\nprint("Both:", sorted(north & south))\nprint("Either:", sorted(north | south))\nprint("Only north:", sorted(north - south))\nprint("Is Polaris seen by north?", "Polaris" in north)`,
    java: `import java.util.*;\n\n` + JB('', `        Set<String> north = new TreeSet<>(Arrays.asList("Vega", "Sirius", "Rigel", "Altair", "Vega"));\n        Set<String> south = new TreeSet<>(Arrays.asList("Sirius", "Betelgeuse", "Altair", "Polaris"));\n        Set<String> both = new TreeSet<>(north);\n        both.retainAll(south);\n        Set<String> either = new TreeSet<>(north);\n        either.addAll(south);\n        Set<String> onlyNorth = new TreeSet<>(north);\n        onlyNorth.removeAll(south);\n        System.out.println("North: " + north);\n        System.out.println("Both: " + both);\n        System.out.println("Either: " + either);\n        System.out.println("Only north: " + onlyNorth);\n        System.out.println("Is Polaris seen by north? " + north.contains("Polaris"));`) },
  { w: 'bins', id: 'b1', title: 'Is a set the right tool?', bins: ['Use a set', 'Use something else'], items: [['Unique visitors to a website', 0, 'Someone who visits ten times should count once: a set drops the repeats for you.'], ['A playlist where order and repeats matter', 1, 'A set forgets order and refuses duplicates. This needs a list.'], ['Checking if a username is already taken', 0, 'A pure membership question, which is what sets answer fastest.'], ['The order customers arrived in', 1, 'Order is the whole point here: use a queue.'], ['Tags on a photo (no duplicates)', 0, 'Unique items where order does not matter.']], why: 'Reach for a set when the only questions are “is it in there?” and “what do these groups share?”. If order or repeats matter, a set throws away the very thing you need.' },
  { w: 'reflect', id: 'r', lp: 'openminded', q: 'Sets ignore order and duplicates. When is “throwing away” information like that helpful, and when is it dangerous?' }
]);

CASE('B4.1.6', [
  story(`<p>The observatory gets a million lookups a day: “Give me the data for star HD-209458.” Searching even a sorted list takes about 20 steps. Bit invents a magic filing cabinet: turn the star’s code into a drawer number using a formula, then open that drawer directly. One step! “That formula is a <b>hash function</b>.”</p>`),
  `<p>A <span class="keyterm">hash table</span> stores key–value pairs in an array of <b>buckets</b>. A <b>hash function</b> converts a key into an index. Lookups, inserts and deletes take <b>O(1)</b> time on average.</p>`,
  terms([['Hash function', 'Maps a key to a bucket index, e.g. (sum of character codes) mod table size. Should be fast, deterministic and spread keys evenly.'], ['Collision', 'Two different keys hash to the same index.'], ['Chaining', 'Each bucket holds a list of entries; colliding keys share the list.'], ['Open addressing (linear probing)', 'If a bucket is taken, try the next one (and the next…) until an empty slot is found.'], ['Load factor', 'Number of entries ÷ number of buckets. When it gets high, collisions increase, so the table is resized and rehashed.']]),
  { w: 'hash', id: 's1', title: 'Hash table lab', q: 'Insert keys and watch where they land. Cause a collision on purpose, then switch between chaining and linear probing.' },
  { w: 'fill', id: 'f1', title: 'Hash by hand', q: 'Hash function: <code>h(key) = key mod 7</code>. Where do these keys go?', blanks: [['h(15)', '1', 'numeric'], ['h(21)', '0', 'numeric'], ['h(22) (collides with 15!)', '1', 'numeric'], ['With linear probing, 22 is stored at index', '2', 'numeric']], hint: 'mod means the remainder after dividing. 15 ÷ 7 is 2 remainder 1.', why: '15 and 22 both leave remainder 1, so they collide. Linear probing tries the next slot along: index 2 is free, so 22 goes there.' },
  `<p>You rarely build a hash table yourself, because every language ships one. In Python it is the <code>dict</code>: <code>mag["Vega"] = 0.03</code> stores and <code>mag.get("Vega")</code> fetches. In Java it is the <code>HashMap</code>: <code>mag.put("Vega", 0.03)</code> and <code>mag.get("Vega")</code>, which gives <code>null</code> if the key is missing. Sets are usually hash tables too, storing keys with no values, which is why “is it in there?” is so fast.</p>`,
  { w: 'quiz', id: 'q1', title: 'The table is filling up', q: 'A hash table with 10 buckets holds 9 entries, so its load factor is 0.9. Lookups are getting slower. What should a well-behaved hash table do?', options: ['Make a bigger table and re-hash every entry into it', 'Delete the oldest entries to make room', 'Switch to a slower hash function', 'Nothing: load factor has no effect on speed'], answer: 0, hints: [null, 'A data structure that silently throws your data away would be a disaster.', 'A slower hash function makes every single operation slower and does not reduce collisions.', 'The fuller the table, the more keys land in the same bucket, and each collision means extra searching.'], why: 'Past a threshold (0.7 is common) the table grows and every key is hashed again for the new size. That resize costs time once, but it keeps everyday lookups close to O(1).' },
  table(['Core ADT principle', 'Why it matters'], [['Choose by operations', 'Pick the ADT whose fast operations match your most frequent tasks'], ['Time vs space trade-offs', 'Hash tables use extra memory for speed; linked lists use pointers for flexibility'], ['Encapsulation', 'Users of an ADT rely on its interface, not its internals'], ['Worst cases matter', 'Hash tables degrade with bad hash functions; BSTs degrade when unbalanced']]),
  { w: 'code', id: 'c1', title: 'A tiny hash table with chaining', q: 'Five stars, five buckets. Run it and find the bucket where two stars have collided and are sharing a chain.',
    expect: 'Load factor: 0.625', goal: 'This table is full to the brim: 5 entries in 5 buckets is a load factor of 1.0. Work out and print the load factor (entries ÷ buckets), then pick the <b>smallest</b> table size that brings it to 0.7 or below. The line should read <code>Load factor: 0.625</code>.', hint: 'Count the entries by adding up the length of every bucket, and divide by <code>SIZE</code>. Then try sizes: 5 ÷ 6 is 0.83, 5 ÷ 7 is 0.71…', learn: 'Look at the buckets again at the new size: is there still a collision? A lower load factor makes collisions less likely, not impossible. That is why every hash table needs a collision strategy as well as room to breathe.',
    py: `SIZE = 5\ntable = [[] for _ in range(SIZE)]\n\ndef h(key):\n    return sum(ord(c) for c in key) % SIZE\n\ndef put(key, value):\n    bucket = table[h(key)]\n    for pair in bucket:\n        if pair[0] == key:\n            pair[1] = value\n            return\n    bucket.append([key, value])\n\ndef get(key):\n    for k, v in table[h(key)]:\n        if k == key:\n            return v\n    return None\n\nfor star, mag in [("Vega", 0.03), ("Sirius", -1.46), ("Rigel", 0.13), ("Deneb", 1.25), ("Spica", 0.97)]:\n    put(star, mag)\nfor i, bucket in enumerate(table):\n    print(i, bucket)\nprint("Rigel ->", get("Rigel"))`,
    java: `import java.util.*;\n\n` + JB(`class HashTable {\n    static final int SIZE = 5;\n    List<List<String[]>> table = new ArrayList<>();\n\n    HashTable() {\n        for (int i = 0; i < SIZE; i++) {\n            table.add(new ArrayList<>());\n        }\n    }\n\n    int h(String key) {\n        int s = 0;\n        for (char c : key.toCharArray()) {\n            s += c;\n        }\n        return s % SIZE;\n    }\n\n    void put(String k, String v) {\n        for (String[] p : table.get(h(k))) {\n            if (p[0].equals(k)) {\n                p[1] = v;\n                return;\n            }\n        }\n        table.get(h(k)).add(new String[]{k, v});\n    }\n\n    String get(String k) {\n        for (String[] p : table.get(h(k))) {\n            if (p[0].equals(k)) {\n                return p[1];\n            }\n        }\n        return null;\n    }\n}`, `        HashTable t = new HashTable();\n        String[][] data = {{"Vega", "0.03"}, {"Sirius", "-1.46"}, {"Rigel", "0.13"}, {"Deneb", "1.25"}, {"Spica", "0.97"}};\n        for (String[] d : data) {\n            t.put(d[0], d[1]);\n        }\n        for (int i = 0; i < HashTable.SIZE; i++) {\n            StringBuilder sb = new StringBuilder(i + " ");\n            for (String[] p : t.table.get(i)) {\n                sb.append("[").append(p[0]).append(", ").append(p[1]).append("] ");\n            }\n            System.out.println(sb);\n        }\n        System.out.println("Rigel -> " + t.get("Rigel"));`) },
  { w: 'reflect', id: 'r', lp: 'reflective', q: 'You’ve now met lists, stacks, queues, linked lists, trees, sets and hash tables. Which one surprised you most, and which would you reach for first in your own project?' }
]);
