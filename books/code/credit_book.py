# Flat B4.1.1: one promise, CreditBook, and two implementations that keep it.
# The pages print the promise as a table with three rules. They do not print these two classes.
#   buy(name, dollars)   goods are taken now, to be paid for later; gives back nothing
#   pay(name, dollars)   money comes in; gives back True if it is taken, False if it is refused
#   owes(name)           a question; gives back a number of dollars
# Rule A: a customer owes the sum of what they bought, less the payments that were taken.
# Rule B: a customer who never bought anything owes 0.
# Rule C: a payment up to the debt is taken. A larger one is refused, and the book stays as it is.
# Amounts are whole dollars, 1 or more.


class TotalBook:
    """Implementation 1: one number for each customer."""

    def __init__(self):
        self.__total = {}

    def buy(self, name, dollars):
        self.__total[name] = self.owes(name) + dollars

    def pay(self, name, dollars):
        if dollars > self.owes(name):
            return False
        self.__total[name] -= dollars
        return True

    def owes(self, name):
        return self.__total.get(name, 0)


class EntryBook:
    """Implementation 2: one entry for each purchase and each payment. A payment is kept as a number below 0."""

    def __init__(self):
        self.__entries = []

    def buy(self, name, dollars):
        self.__entries.append((name, dollars))

    def pay(self, name, dollars):
        if dollars > self.owes(name):
            return False
        self.__entries.append((name, -dollars))
        return True

    def owes(self, name):
        total = 0
        for who, dollars in self.__entries:
            if who == name:
                total = total + dollars
        return total
