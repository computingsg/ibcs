reader = open("chat.txt", "r")
lines = 0
for line in reader:
    lines = lines + 1
reader.close()
print(lines)
