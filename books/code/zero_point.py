def highest(jumps):
    level = 0
    best = 0
    for jump in jumps:
        if jump == "Y":
            level = level + 1
            best = max(best, level)
        else:
            level = 0
    return best
