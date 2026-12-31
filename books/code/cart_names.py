blue = Cart("blue", 9)
mine = blue
before = blue.get_scoops()
mine.spin()
print(blue.get_scoops())
print(before)
