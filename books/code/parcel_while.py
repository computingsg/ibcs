def pick(count, seconds):
    return seconds % count

count = 6
music = [11, 7, 8, 15, 5]
n = 0
while count > 1:
    i = pick(count, music[n])
    print(i)
    count = count - 1
    n = n + 1
print(count, "left")
