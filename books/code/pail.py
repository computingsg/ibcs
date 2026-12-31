class Pail:
    def __init__(self, fish):
        self.fish = fish

    def pour_into(self, other):
        other.fish = other.fish + self.fish
        self.fish = 0
