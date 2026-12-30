lines = ["10", "8", "$20", "", "ten", "6"]
total = 0
for line in lines:
    amount = int(line)
    total = total + amount
print(total)
