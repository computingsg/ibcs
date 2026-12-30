lines = ["10", "8", "$20", "", "ten", "6"]
total = 0
skipped = 0
for line in lines:
    try:
        amount = int(line)
        total = total + amount
    except ValueError:
        skipped = skipped + 1
    finally:
        print(total)
print("skipped", skipped)
