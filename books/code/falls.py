def falls(jumps):
    level = 0
    count = 0
    for jump in jumps:
        if jump == "Y":
            level = level + 1
        else:
            count = count + 1
            level = 0
    return count
