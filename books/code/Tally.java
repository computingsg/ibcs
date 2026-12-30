static int total = 0;

static double add(int boxes) {
    double cost = boxes * 68.80;
    total = total + boxes;
    return cost;
}

public static void main(String[] args) {
    double first = add(2);
    double second = add(4);
    System.out.println(total + " " + second);
}
