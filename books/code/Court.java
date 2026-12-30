String[] teams = {"Red", "Blue", "Green", "White"};
Queue<String> queue = new LinkedList<>();
for (String team : teams) {
    queue.add(team);
}
System.out.println(queue.peek() + " " + queue.size());
while (!queue.isEmpty()) {
    String team = queue.poll();
    System.out.println("on court: " + team);
}
