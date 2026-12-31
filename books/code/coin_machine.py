class CoinMachine:
    def __init__(self, name, box, coins):
        self.name = name
        self.box = box
        self.coins = coins

    def insert_coin(self):
        self.coins = self.coins + 1
