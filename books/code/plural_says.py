def plural(n, word):
    if n == 1:
        print("1 " + word)
    print(str(n) + " " + word + "s")

print(plural(1, "lift"))
