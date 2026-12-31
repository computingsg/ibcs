class Chair:
    minutes = 5
    sessions = 0

    def __init__(self):
        self.coins = 0
        self.left = 0

    def insert_coin(self):
        self.coins = self.coins + 1
        self.left = self.left + Chair.minutes
        Chair.sessions = Chair.sessions + 1

    @staticmethod
    def buys(n):
        return n * Chair.minutes

print(Chair.buys(4))
chair1 = Chair()
chair2 = Chair()
chair1.insert_coin()
chair1.insert_coin()
chair2.insert_coin()
print(Chair.sessions)
