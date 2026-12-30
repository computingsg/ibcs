total = 0

def add(boxes):
    global total
    cost = boxes * 68.80
    total = total + boxes
    return cost

first = add(2)
second = add(4)
print(total, second)
