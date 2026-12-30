def tag(line):
    cut = line.find(": ")
    unit = line[6:cut]
    words = line[cut + 2:]
    return unit + " x" + str(len(words))

a = "07:05 #04-02: Slippers gone!"
b = "07:15 #10-123: Found them!"
print(tag(a))
print(tag(b))
