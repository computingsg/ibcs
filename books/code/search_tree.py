# The search tree of flat B4.1.4. The pages print the lines between "printed: name" and "printed: end" as they stand
# here. The class SearchTree.java does the same in Java. make_b4_0104_data.py runs both.

# printed: node
class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
# printed: end


class Tree:
    def __init__(self):
        self.root = None

    # printed: search
    def search(self, key):
        here = self.root
        while here is not None:
            if key == here.key:
                return here
            if key < here.key:
                here = here.left
            else:
                here = here.right
        return None
    # printed: end

    # printed: insert
    def insert(self, key):
        parent = None
        here = self.root
        while here is not None:
            parent = here
            if key < here.key:
                here = here.left
            else:
                here = here.right
        node = Node(key)
        if parent is None:
            self.root = node
        elif key < parent.key:
            parent.left = node
        else:
            parent.right = node
    # printed: end

    # printed: walk
    def walk(self, here):
        if here is not None:
            # place 1
            self.walk(here.left)
            # place 2
            self.walk(here.right)
            # place 3
    # printed: end

    # printed: height
    def height(self, here):
        if here is None:
            return -1
        left = self.height(here.left)
        right = self.height(here.right)
        return 1 + max(left, right)
    # printed: end


class Lighthouses(Tree):
    # printed: in_order
    def walk(self, here):
        if here is not None:
            self.walk(here.left)
            print(here.key)
            self.walk(here.right)
    # printed: end
