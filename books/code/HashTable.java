// The hash tables of flat B4.1.6 in Java, as hash_table.py has them in Python. The pages print the lines between
// "printed: name" and "printed: end" as they stand here. get() of ListTable is a question with two gaps, so it is not here.

// printed: entry
class Entry {
    int key;
    String value;

    Entry(int key, String value) {
        this.key = key;
        this.value = value;
    }
}
// printed: end

/** Linear probing: one entry to a slot. */
class Table {
    // printed: table
    int size;
    Entry[] slots;

    Table(int size) {
        this.size = size;
        slots = new Entry[size];
    }

    int home(int key) {
        return key % size;
    }
    // printed: end

    // printed: put
    void put(int key, String value) {
        int i = home(key);
        while (slots[i] != null) {
            if (slots[i].key == key) {
                slots[i].value = value;
                return;
            }
            i = (i + 1) % size;
        }
        slots[i] = new Entry(key, value);
    }
    // printed: end

    // printed: get
    String get(int key) {
        int i = home(key);
        while (slots[i] != null) {
            if (slots[i].key == key) {
                return slots[i].value;
            }
            i = (i + 1) % size;
        }
        return null;
    }
    // printed: end
}

/** One entry in the list of a slot. */
class Node {
    int key;
    String value;
    Node next;

    Node(int key, String value) {
        this.key = key;
        this.value = value;
    }
}

/** Chaining: a slot holds the first node of a list, or null. A new entry goes to the end of its list. */
class ListTable {
    int size;
    Node[] slots;

    ListTable(int size) {
        this.size = size;
        slots = new Node[size];
    }

    int home(int key) {
        return key % size;
    }

    void put(int key, String value) {
        int i = home(key);
        Node last = null;
        Node here = slots[i];
        while (here != null) {
            if (here.key == key) {
                here.value = value;
                return;
            }
            last = here;
            here = here.next;
        }
        if (last == null) {
            slots[i] = new Node(key, value);
        } else {
            last.next = new Node(key, value);
        }
    }
}

/** The hash function for words. */
class WordTable {
    int size;

    WordTable(int size) {
        this.size = size;
    }

    // printed: word_home
    int home(String word) {
        int h = 0;
        for (char c : word.toCharArray()) {
            h = 2 * h + (c - 96);
            h = h % size;
        }
        return h;
    }
    // printed: end
}
