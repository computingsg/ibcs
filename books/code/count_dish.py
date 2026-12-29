def count_dish(dishes, name):
    count = 0
    for dish in dishes:
        if dish == name:
            count = count + 1
    return count
