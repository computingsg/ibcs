class Dispenser:
    def __init__(self):
        self.__unlocked = False
        self.__cups = 0

    def press_safety(self):
        self.__unlocked = True

    def hot(self):
        if not self.__unlocked:
            return "locked"
        self.__unlocked = False
        self.__cups += 1
        return "hot water"

    def get_cups(self):
        return self.__cups
