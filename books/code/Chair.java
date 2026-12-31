class Chair {
    static int minutes = 5;
    static int sessions = 0;
    int coins;
    int left;

    Chair() {
        coins = 0;
        left = 0;
    }

    void insertCoin() {
        coins = coins + 1;
        left = left + minutes;
        sessions = sessions + 1;
    }

    static int buys(int n) {
        return n * minutes;
    }
}

System.out.println(Chair.buys(4));
Chair chair1 = new Chair();
Chair chair2 = new Chair();
chair1.insertCoin();
chair1.insertCoin();
chair2.insertCoin();
System.out.println(Chair.sessions);
