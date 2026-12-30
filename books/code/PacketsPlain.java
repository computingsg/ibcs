String[] lines = {"10", "8", "$20", "", "ten", "6"};
int total = 0;
for (String line : lines) {
    int amount = Integer.parseInt(line);
    total = total + amount;
}
System.out.println(total);
