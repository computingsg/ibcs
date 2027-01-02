import java.util.ArrayList;

// Implementation 2: one entry for each purchase and each payment.
class EntryBook implements CreditBook {
    private ArrayList<CreditEntry> entries = new ArrayList<>();

    public void buy(String name, int dollars) {
        entries.add(new CreditEntry(name, dollars));
    }

    public boolean pay(String name, int dollars) {
        if (dollars > owes(name)) {
            return false;
        }
        entries.add(new CreditEntry(name, -dollars));
        return true;
    }

    public int owes(String name) {
        int total = 0;
        for (CreditEntry entry : entries) {
            if (entry.getName().equals(name)) {
                total = total + entry.getDollars();
            }
        }
        return total;
    }
}
