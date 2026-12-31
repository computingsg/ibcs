class CoinMachine {
    String name;
    int box;
    int coins;

    CoinMachine(String name, int box, int coins) {
        this.name = name;
        this.box = box;
        this.coins = coins;
    }

    void insertCoin() {
        coins = coins + 1;
    }
}
