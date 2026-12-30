BufferedReader reader = new BufferedReader(
        new FileReader("count.txt"));
String text = reader.readLine();
reader.close();
int count = Integer.parseInt(text) + 1;
FileWriter writer = new FileWriter("count.txt");
writer.write(count + "\n");
writer.close();
System.out.println("Good morning number " + count);
