def wash(floor):
    if floor == 0:
        print("water off")
        return
    print("wash floor", floor)
    wash(floor - 1)
    print("take sign", floor)
