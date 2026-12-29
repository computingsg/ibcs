def side(a, b):
    if b == 0:
        return a
    return side(b, a % b)
