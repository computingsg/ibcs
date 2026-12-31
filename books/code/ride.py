class Ride:
    def __init__(self, tune, seconds):
        self.tune = tune
        self.seconds = seconds
        self.left = 0
        self.coins = 0

    def insert_coin(self):
        self.coins = self.coins + 1
        self.left = self.left + self.seconds

    def tick(self, passed):
        self.left = self.left - passed
        if self.left < 0:
            self.left = 0

    def is_running(self):
        return self.left > 0
