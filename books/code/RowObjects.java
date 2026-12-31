public class RowObjects {
    public static void main(String[] args) {
        CoinMachine rocket = new CoinMachine("rocket", 40, 8);
        CoinMachine claw = new CoinMachine("claw", 60, 12);
        CoinMachine chair = new CoinMachine("chair", 50, 49);
        rocket.insertCoin();
    }
}
