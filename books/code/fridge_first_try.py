for shelf in fridge:
    for day in shelf:
        if day != 0 and day < today:
            log.append(day)
            day = 0
