def join(left, right):
    row = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] < right[j]:
            row.append(left[i])
            i = i + 1
        else:
            row.append(right[j])
            j = j + 1
    while i < len(left):
        row.append(left[i])
        i = i + 1
    while j < len(right):
        row.append(right[j])
        j = j + 1
    return row
