fridge = [[14, 12, 0, 15],
          [13, 0, 0, 12],
          [0, 16, 14, 0]]
free = 0
for shelf in fridge:
    for day in shelf:
        if day == 0:
            free = free + 1
print(free)
