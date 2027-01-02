// One entry of an EntryBook: a payment has a number below 0.
class CreditEntry {
    private String name;
    private int dollars;

    public CreditEntry(String name, int dollars) {
        this.name = name;
        this.dollars = dollars;
    }

    public String getName() {
        return name;
    }

    public int getDollars() {
        return dollars;
    }
}
