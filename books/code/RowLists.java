public class RowLists {
    static String[] names = {"rocket", "claw", "chair"};
    static int[] boxes = {40, 60, 50};
    static int[] coins = {8, 12, 49};

    static void insertCoin(int i) {
        coins[i] = coins[i] + 1;
    }

    public static void main(String[] args) {
        insertCoin(0);
    }
}
