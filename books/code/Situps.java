int situps = 38;
String grade;
if (situps > 42) {
    grade = "A";
} else if (situps >= 40) {
    grade = "B";
} else if (situps >= 37) {
    grade = "C";
} else if (situps >= 34) {
    grade = "D";
} else if (situps >= 31) {
    grade = "E";
} else {
    grade = "none";
}
System.out.println(situps + " " + grade);
