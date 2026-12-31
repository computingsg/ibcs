class Bib {
    static int nextNumber = 1;
    int number;

    Bib() {
        number = nextNumber;
        nextNumber = nextNumber + 1;
    }
}
