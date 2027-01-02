// Flat B4.1.1: the promise, as far as Java can write it: three headings and no code. The rules stand in credit_book.py.
interface CreditBook {
    void buy(String name, int dollars);
    boolean pay(String name, int dollars);
    int owes(String name);
}
