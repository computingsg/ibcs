import java.util.HashMap;

// Implementation 1: one number for each customer.
class TotalBook implements CreditBook {
    private HashMap<String, Integer> total = new HashMap<>();

    public void buy(String name, int dollars) {
        total.put(name, owes(name) + dollars);
    }

    public boolean pay(String name, int dollars) {
        if (dollars > owes(name)) {
            return false;
        }
        total.put(name, owes(name) - dollars);
        return true;
    }

    public int owes(String name) {
        return total.getOrDefault(name, 0);
    }
}
