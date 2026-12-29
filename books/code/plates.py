def plates(dishes, take):
    if take == 0 or take == dishes:
        return 1
    with_it = plates(dishes - 1, take - 1)
    without = plates(dishes - 1, take)
    return with_it + without
