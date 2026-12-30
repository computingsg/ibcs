Scanner reader = new Scanner(new File("chat.txt"));
int lines = 0;
while (reader.hasNextLine()) {
    String line = reader.nextLine();
    lines = lines + 1;
}
reader.close();
System.out.println(lines);
