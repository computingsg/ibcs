class ReportBook:
    def __init__(self, mark):
        self.__mark = mark
        self.__signed = False

    def get_mark(self):
        return self.__mark

    def sign(self):
        self.__signed = True

    def is_signed(self):
        return self.__signed
