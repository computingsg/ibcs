String line = "07:05 #04-02: Slippers gone!";
String time = line.substring(0, 5);
String unit = line.substring(6, 12);
String message = line.substring(14);
char first = line.charAt(0);
System.out.println(line.length());
