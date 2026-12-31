class Pail {
    int fish;

    Pail(int fish) {
        this.fish = fish;
    }

    void pourInto(Pail other) {
        other.fish = other.fish + fish;
        fish = 0;
    }
}
