static final int PRICE = 6880;
static int left = 40;

static String order(String unit, int boxes) {
    int cost = boxes * PRICE;
    left = left - boxes;
    int dollars = cost / 100;
    int cents = cost % 100;
    String money = dollars + "." + cents;
    return unit + ": $" + money;
}

public static void main(String[] args) {
    System.out.println(order("#04-02", 2));
    System.out.println(order("#11-08", 12));
    System.out.println(left);
}
