sweets = 24
children = 5
print("open the tin")
try:
    each = sweets // children
    print("each child gets", each)
except ZeroDivisionError:
    print("nobody came")
finally:
    print("close the tin")
print("lights off")
