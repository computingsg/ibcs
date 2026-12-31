class ScreenTime:
    def __init__(self, limit, code):
        self.__limit = limit
        self.__used = 0
        self.__code = code

    def use(self, minutes):
        allowed = self.__limit - self.__used
        if minutes < allowed:
            allowed = minutes
        self.__used += allowed
        return allowed

    def set_limit(self, code, limit):
        if code == self.__code and limit >= 0:
            self.__limit = limit
