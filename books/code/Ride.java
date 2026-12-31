class Ride {
    String tune;
    int seconds;
    int left;
    int coins;

    Ride(String tune, int seconds) {
        this.tune = tune;
        this.seconds = seconds;
        left = 0;
        coins = 0;
    }

    void insertCoin() {
        coins = coins + 1;
        left = left + seconds;
    }

    void tick(int passed) {
        left = left - passed;
        if (left < 0) {
            left = 0;
        }
    }

    boolean isRunning() {
        return left > 0;
    }
}
