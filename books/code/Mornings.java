BufferedReader reader = new BufferedReader(
        new FileReader("chat.txt"));
int count = 0;
String line = reader.readLine();
while (line != null) {
    if (line.contains("Good morning")) {
        count = count + 1;
    }
    line = reader.readLine();
}
reader.close();
System.out.println(count);
