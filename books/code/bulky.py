def fee(items):
    extra = items - 3
    if extra < 0:
        extra = 0
    return extra * 10

month = [2, 5, 3, 7]
total = 0
for n in month:
    total = total + fee(n)
print(total)
