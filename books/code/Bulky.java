static int fee(int items) {
    int extra = items - 3;
    if (extra < 0) {
        extra = 0;
    }
    return extra * 10;
}

public static void main(String[] args) {
    int[] month = {2, 5, 3, 7};
    int total = 0;
    for (int n : month) {
        total = total + fee(n);
    }
    System.out.println(total);
}
