PRICE = 6880
left = 40

def order(unit, boxes):
    global left
    cost = boxes * PRICE
    left = left - boxes
    dollars = cost // 100
    cents = cost % 100
    money = str(dollars) + "." + str(cents)
    return unit + ": $" + money

print(order("#04-02", 2))
print(order("#11-08", 12))
print(left)
