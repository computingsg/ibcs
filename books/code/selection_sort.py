def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        small = i
        for j in range(i + 1, n):
            if a[j] < a[small]:
                small = j
        if small != i:
            a[i], a[small] = a[small], a[i]
