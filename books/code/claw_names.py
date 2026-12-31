class Claw:
    def __init__(self, prizes):
        self.__box = ["bear"] * prizes
        self.__coins = 0
        self.__plays = 0

    def insert_coin(self):
        self.__coins += 1

    def play(self):
        if self.__plays == self.__coins:
            return "no coin"
        self.__plays += 1
        firm = self.__plays % 3 == 0
        if firm and len(self.__box) > 0:
            self.__box.pop()
            return "prize"
        return "slip"

    def get_prizes(self):
        return len(self.__box)

    def get_coins(self):
        return self.__coins
