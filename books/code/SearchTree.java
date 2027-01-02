// The search tree of flat B4.1.4. The pages print the lines between "printed: name" and "printed: end" as they stand
// here. search_tree.py does the same in Python. make_b4_0104_data.py runs both.

// printed: node
class Node {
    int key;
    Node left;
    Node right;

    Node(int key) {
        this.key = key;
    }
}
// printed: end

class Tree {
    Node root;

    // printed: search
    Node search(int key) {
        Node here = root;
        while (here != null) {
            if (key == here.key) {
                return here;
            }
            if (key < here.key) {
                here = here.left;
            } else {
                here = here.right;
            }
        }
        return null;
    }
    // printed: end

    // printed: insert
    void insert(int key) {
        Node parent = null;
        Node here = root;
        while (here != null) {
            parent = here;
            if (key < here.key) {
                here = here.left;
            } else {
                here = here.right;
            }
        }
        Node node = new Node(key);
        if (parent == null) {
            root = node;
        } else if (key < parent.key) {
            parent.left = node;
        } else {
            parent.right = node;
        }
    }
    // printed: end

    // printed: walk
    void walk(Node here) {
        if (here != null) {
            // place 1
            walk(here.left);
            // place 2
            walk(here.right);
            // place 3
        }
    }
    // printed: end
}

class Lighthouses extends Tree {
    // printed: in_order
    void walk(Node here) {
        if (here != null) {
            walk(here.left);
            System.out.println(here.key);
            walk(here.right);
        }
    }
    // printed: end
}
