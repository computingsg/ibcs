def counted_twice(forms, size):
    seen = [False] * size
    for number in forms:
        if seen[number]:
            return True
        seen[number] = True
    return False
