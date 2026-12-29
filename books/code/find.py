def find(a, x, low, high):
    if low > high:
        return -1
    mid = (low + high) // 2
    if a[mid] == x:
        return mid
    if a[mid] < x:
        return find(a, x, mid + 1, high)
    return find(a, x, low, mid - 1)
