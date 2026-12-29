def add(a, x):
    a.append(x)
    i = len(a) - 1
    while i > 0 and a[i - 1] > x:
        a[i] = a[i - 1]
        i = i - 1
    a[i] = x
