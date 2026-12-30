lines = ["10", "8", "$20", "", "ten", "6"]
total = 0
skipped = 0
try:
    for line in lines:
        amount = int(line)
        total = total + amount
except ValueError:
    skipped = skipped + 1
print(total, skipped)
