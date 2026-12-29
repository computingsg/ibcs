def more(empties):
    if empties < 10:
        return 0
    cans = empties // 10
    return cans + more(cans + empties % 10)
