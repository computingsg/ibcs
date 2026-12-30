static String gradeP(double time) {
    if (time < 10.2) {
        return "A";
    } else if (time <= 10.3) {
        return "B";
    } else if (time <= 10.5) {
        return "C";
    } else if (time <= 10.7) {
        return "D";
    } else if (time <= 11.1) {
        return "E";
    } else {
        return "none";
    }
}

static String gradeQ(double time) {
    if (time > 11.1) {
        return "none";
    } else if (time >= 10.8) {
        return "E";
    } else if (time >= 10.6) {
        return "D";
    } else if (time >= 10.4) {
        return "C";
    } else if (time >= 10.2) {
        return "B";
    } else {
        return "A";
    }
}
