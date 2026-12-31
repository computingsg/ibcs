class Weigher:
    def __init__(self, tickets):
        self.coins = 0
        self.tickets = tickets
        self.paid = False

    def insert_coin(self):
        self.coins += 1
        self.paid = True

    def weigh(self, grams):
        if not self.paid or self.tickets == 0:
            return "No ticket"
        self.paid = False
        self.tickets -= 1
        return str(grams) + " g"

a = Weigher(50)
a.insert_coin()
print(a.weigh(6400))
