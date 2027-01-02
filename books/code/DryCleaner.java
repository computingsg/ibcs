// The shop of the problem set of B4.1 in Java, as dry_cleaner.py has it in Python. The pages print the lines between
// "printed: name" and "printed: end" as they stand here. Questions 4 and 5 ask what is wrong in collect and in freeHook,
// so both stand here as the pages print them.

class Piece {
    int slip;
    int hour;
    String what;
    Hook hook;

    Piece(int slip, int hour, String what) {
        this.slip = slip;
        this.hour = hour;
        this.what = what;
    }
}

class Hook {
    int number;
    Piece piece;
    Hook next;

    Hook(int number) {
        this.number = number;
    }
}

class Entry {
    int key;
    Piece value;

    Entry(int key, Piece value) {
        this.key = key;
        this.value = value;
    }
}

/** Linear probing. A slot whose entry was taken out keeps a mark: the key -1. */
class Table {
    int size;
    Entry[] slots;

    Table(int size) {
        this.size = size;
        slots = new Entry[size];
    }

    int home(int key) {
        return key % size;
    }

    void put(int key, Piece value) {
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

    Piece get(int key) {
        int i = home(key);
        while (slots[i] != null) {
            if (slots[i].key == key) {
                return slots[i].value;
            }
            i = (i + 1) % size;
        }
        return null;
    }

    void remove(int key) {
        int i = home(key);
        while (slots[i] != null) {
            if (slots[i].key == key) {
                slots[i] = new Entry(-1, null);
                return;
            }
            i = (i + 1) % size;
        }
    }
}

class Hour {
    int key;
    int slip;
    Hour left;
    Hour right;

    Hour(int key, int slip) {
        this.key = key;
        this.slip = slip;
    }
}

/** A binary search tree that does not balance itself. */
class Hours {
    Hour root;

    void insert(int hour, int slip) {
        Hour parent = null;
        Hour here = root;
        while (here != null) {
            parent = here;
            here = hour < here.key ? here.left : here.right;
        }
        Hour node = new Hour(hour, slip);
        if (parent == null) {
            root = node;
        } else if (hour < parent.key) {
            parent.left = node;
        } else {
            parent.right = node;
        }
    }

    void remove(int hour) {
        root = without(root, hour);
    }

    private Hour without(Hour here, int hour) {
        if (here == null) return null;
        if (hour < here.key) {
            here.left = without(here.left, hour);
        } else if (hour > here.key) {
            here.right = without(here.right, hour);
        } else if (here.left == null) {
            return here.right;
        } else if (here.right == null) {
            return here.left;
        } else {
            Hour low = here.right;
            while (low.left != null) low = low.left;
            here.key = low.key;
            here.slip = low.slip;
            here.right = without(here.right, low.key);
        }
        return here;
    }

    /** The slip that belongs to the first hour after this one, or null. */
    Integer after(int hour) {
        Hour best = null;
        Hour here = root;
        while (here != null) {
            if (here.key > hour) {
                best = here;
                here = here.left;
            } else {
                here = here.right;
            }
        }
        return best == null ? null : best.slip;
    }
}

class Shop {
    Hook counter;
    Table table;
    Hours hours = new Hours();
    Set<Integer> ready = new HashSet<>();
    Set<Integer> paid = new HashSet<>();

    Shop(int hooks, int slots) {
        table = new Table(slots);
        counter = new Hook(1);
        Hook last = counter;
        for (int n = 2; n <= hooks; n++) {
            last.next = new Hook(n);
            last = last.next;
        }
        last.next = counter;
    }

    void step() {
        counter = counter.next;
    }

    Hook freeHook() {
        // printed: free_hook
        Hook here = counter;
        while (here.piece != null) {
            here = here.next;
        }
        return here;
        // printed: end
    }

    void takeIn(Piece piece) {
        Hook hook = freeHook();
        while (counter != hook) step();
        hook.piece = piece;
        piece.hook = hook;
        table.put(piece.slip, piece);
        hours.insert(piece.hour, piece.slip);
    }

    Integer where(int slip) {
        Piece piece = table.get(slip);
        return piece == null ? null : piece.hook.number;
    }

    Integer nextDue(int hour) {
        return hours.after(hour);
    }

    /** Hands over a piece that is ready and paid. */
    Piece collect(int slip) {
        // printed: collect
        Piece piece = table.get(slip);
        piece.hook.piece = null;
        table.remove(slip);
        ready.remove(slip);
        paid.remove(slip);
        return piece;
        // printed: end
    }
}
