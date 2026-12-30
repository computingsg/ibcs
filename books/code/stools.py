leaving = ["07", "02", "11", "05"]
pile = []
for door in leaving:
    pile.append(door)
print(pile[-1], len(pile))
while len(pile) > 0:
    door = pile.pop()
    print("return to", door)
