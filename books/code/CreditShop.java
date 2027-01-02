public class CreditShop {
    public static void main(String[] args) {
        CreditBook book = new TotalBook();
        book.buy("tailor", 12);
        book.buy("driver", 5);
        book.pay("tailor", 8);
        book.buy("tailor", 3);
        System.out.println(book.owes("tailor"));
    }
}
