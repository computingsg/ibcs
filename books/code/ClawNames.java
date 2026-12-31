class Claw {
    private ArrayList<String> box = new ArrayList<>();
    private int coins = 0;
    private int plays = 0;

    public Claw(int prizes) {
        for (int i = 0; i < prizes; i++) {
            box.add("bear");
        }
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
        if (firm && box.size() > 0) {
            box.remove(box.size() - 1);
            return "prize";
        }
        return "slip";
    }

    public int getPrizes() {
        return box.size();
    }

    public int getCoins() {
        return coins;
    }
}
