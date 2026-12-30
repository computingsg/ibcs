def average(lines):
    total = 0
    count = 0
    for line in lines:
        try:
            total = total + int(line)
            count = count + 1
        except ValueError:
            print("skip", line)
    return total // count

a = ["8", "eight", "12"]
b = ["red", "green"]
print(average(a))
print(average(b))
print("end")
