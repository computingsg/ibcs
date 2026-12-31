class Cart:
    sticks = 4

    def __init__(self, colour, scoops):
        self.colour = colour
        self.__scoops = scoops

    def spin(self):
        if self.__scoops > 0 and Cart.sticks > 0:
            self.__scoops -= 1
            Cart.sticks -= 1

    def get_scoops(self):
        return self.__scoops
