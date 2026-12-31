class Stepper:
    def __init__(self):
        self.steps = 0

    def step(self):
        self.steps += 1

    def reached(self, target):
        return self.steps >= target

    def board(self):
        return "Steps: " + str(self.steps)
