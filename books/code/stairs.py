jump = [0, 10, 2, 13, 4, 5, 15, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 7, 18, 2, 20]
rolls = [3, 4, 6, 2, 5]
trail = []
place = 0
for roll in rolls:
    place = jump[place + roll]
    trail.append(place)
print(trail)
print(trail[0], len(trail))
