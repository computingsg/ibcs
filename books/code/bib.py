class Bib:
    next_number = 1

    def __init__(self):
        self.number = Bib.next_number
        Bib.next_number = Bib.next_number + 1
