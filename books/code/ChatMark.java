String line = "07:06 #10-123: Not me.";
int cut = line.indexOf(": ");
String unit = line.substring(6, cut);
String message = line.substring(cut + 2);
String floor = unit.substring(1, 3);
String label = "floor " + floor;
System.out.println(line.replace(unit, label));
System.out.println(message.toUpperCase());
