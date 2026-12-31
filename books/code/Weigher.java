class Weigher {
    int coins = 0;
    int tickets;
    boolean paid = false;

    Weigher(int tickets) {
        this.tickets = tickets;
    }

    void insertCoin() {
        coins++;
        paid = true;
    }

    String weigh(int grams) {
        if (!paid || tickets == 0) {
            return "No ticket";
        }
        paid = false;
        tickets--;
        return grams + " g";
    }
}

Weigher a = new Weigher(50);
a.insertCoin();
System.out.println(a.weigh(6400));
