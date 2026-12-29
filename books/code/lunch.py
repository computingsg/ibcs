def lunch(n):
    if n == 0:
        print("makan!")
        return
    print("take off tier", n)
    lunch(n - 1)
    print("put back tier", n)
