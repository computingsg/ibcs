String[] plate = {"carrot", "radish", "fish", "pomelo", "peanuts", "crisps"};
int wishes = 0;
for (String item : plate) {
    if (item.equals("fish")) {
        continue;
    }
    wishes = wishes + 1;
}
System.out.println(wishes);
