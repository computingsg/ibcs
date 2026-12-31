class Turn:
    LIMIT = 8
    inside = 0

    def __init__(self):
        self.left = 0

    def enter(self):
        if Turn.inside < Turn.LIMIT:
            Turn.inside = Turn.inside + 1
            self.left = 5

    @staticmethod
    def room():
        return Turn.LIMIT - Turn.inside
