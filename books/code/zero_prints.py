def highest(jumps):
    level = 0
    best = 0
    for jump in jumps:
        if jump == "Y":
            level = level + 1
            best = max(best, level)
            print("A", jump, level, best)
        print("B", jump, level, best)
    print("C", jump, level, best)
    return best
