def pick(count, seconds):
    return seconds % count

count = 6
music = [11, 7, 8, 15, 5]
for seconds in music:
    i = pick(count, seconds)
    print(i)
    count = count - 1
print(count, "left")
