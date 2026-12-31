class ReportBook {
    private int mark;
    private boolean signed = false;

    public ReportBook(int mark) {
        this.mark = mark;
    }

    public int getMark() {
        return mark;
    }

    public void sign() {
        signed = true;
    }

    public boolean isSigned() {
        return signed;
    }
}
