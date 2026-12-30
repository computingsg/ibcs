String[] lines = {"10", "8", "$20", "", "ten", "6"};
int total = 0;
int skipped = 0;
for (String line : lines) {
    try {
        int amount = Integer.parseInt(line);
        total = total + amount;
    } catch (NumberFormatException e) {
        skipped = skipped + 1;
    } finally {
        System.out.println(total);
    }
}
System.out.println("skipped " + skipped);
