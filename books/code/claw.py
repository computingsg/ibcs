class Claw:
    def __init__(self, prizes):
        self.__prizes = prizes
        self.__coins = 0
        self.__plays = 0

    def insert_coin(self):
        self.__coins += 1

    def play(self):
        if self.__plays == self.__coins:
            return "no coin"
        self.__plays += 1
        firm = self.__plays % 3 == 0
        if firm and self.__prizes > 0:
            self.__prizes -= 1
            return "prize"
        return "slip"

    def get_prizes(self):
        return self.__prizes

    def get_coins(self):
        return self.__coins
