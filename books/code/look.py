def look(a, x, i):
    if i == len(a):
        return -1
    if a[i] == x:
        return i
    return look(a, x, i + 1)
