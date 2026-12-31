class Claw {
    private int prizes;
    private int coins = 0;
    private int plays = 0;

    public Claw(int prizes) {
        this.prizes = prizes;
    }

    public void insertCoin() {
        coins++;
    }

    public String play() {
        if (plays == coins) {
            return "no coin";
        }
        plays++;
        boolean firm = plays % 3 == 0;
        if (firm && prizes > 0) {
            prizes--;
            return "prize";
        }
        return "slip";
    }

    public int getPrizes() {
        return prizes;
    }

    public int getCoins() {
        return coins;
    }
}
