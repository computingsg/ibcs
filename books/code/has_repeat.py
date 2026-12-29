def has_repeat(dishes):
    n = len(dishes)
    for i in range(n):
        for j in range(i + 1, n):
            if dishes[i] == dishes[j]:
                return True
    return False
