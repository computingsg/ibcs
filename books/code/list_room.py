import sys

tree = []
print(len(tree), sys.getsizeof(tree))
for cage in range(9):
    tree.append("dove")
    print(len(tree), sys.getsizeof(tree))
