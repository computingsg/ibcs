String[] leaving = {"07", "02", "11", "05"};
ArrayDeque<String> pile = new ArrayDeque<>();
for (String door : leaving) {
    pile.push(door);
}
System.out.println(pile.peek() + " " + pile.size());
while (!pile.isEmpty()) {
    String door = pile.pop();
    System.out.println("return to " + door);
}
