package java.util;

import java.io.*;

/** A small Scanner for the browser: the methods used in class, reading a String, a File or System.in. */
public final class Scanner implements Iterator<String>, Closeable {
    private final Reader in;
    private final StringBuilder buf = new StringBuilder();
    private int pos;
    private boolean eof, closed;

    public Scanner(String text) { in = new StringReader(text); }
    public Scanner(InputStream s) { in = new InputStreamReader(s); }
    public Scanner(Reader r) { in = r; }
    public Scanner(File f) throws FileNotFoundException { in = new FileReader(f); }

    private boolean more() {
        if (closed) throw new IllegalStateException("Scanner closed");
        if (eof) return false;
        try {
            int c = in.read();
            if (c < 0) { eof = true; return false; }
            buf.append((char) c);
            return true;
        } catch (IOException e) { eof = true; return false; }
    }
    private int at(int i) { while (i >= buf.length()) if (!more()) return -1; return buf.charAt(i); }
    private int start() { int i = pos; while (at(i) >= 0 && Character.isWhitespace((char) at(i))) i++; return i; }
    private String peek() {
        int i = start(), j = i;
        while (at(j) >= 0 && !Character.isWhitespace((char) at(j))) j++;
        return i == j ? null : buf.substring(i, j);
    }
    private void trim() { if (pos > 4096) { buf.delete(0, pos); pos = 0; } }

    public boolean hasNext() { return peek() != null; }
    public String next() {
        String t = peek();
        if (t == null) throw new NoSuchElementException();
        pos = start() + t.length(); trim();
        return t;
    }
    public boolean hasNextLine() { return at(pos) >= 0; }
    public String nextLine() {
        if (at(pos) < 0) throw new NoSuchElementException("No line found");
        int j = pos;
        while (at(j) >= 0 && at(j) != '\n' && at(j) != '\r') j++;
        String s = buf.substring(pos, j);
        if (at(j) == '\r' && at(j + 1) == '\n') j++;
        pos = Math.min(j + 1, buf.length()); trim();
        return s;
    }

    private interface Parse<T> { T of(String s); }
    private <T> boolean can(Parse<T> p) {
        String t = peek();
        if (t == null) return false;
        try { p.of(t); return true; } catch (RuntimeException e) { return false; }
    }
    private <T> T take(Parse<T> p) {
        String t = peek();
        if (t == null) throw new NoSuchElementException();
        T v;
        try { v = p.of(t); } catch (RuntimeException e) { throw new InputMismatchException("For input string: \"" + t + "\""); }
        next();
        return v;
    }
    private static Boolean bool(String s) {
        if (s.equalsIgnoreCase("true")) return true;
        if (s.equalsIgnoreCase("false")) return false;
        throw new IllegalArgumentException();
    }
    public boolean hasNextInt() { return can(Integer::parseInt); }
    public int nextInt() { return take(Integer::parseInt); }
    public boolean hasNextLong() { return can(Long::parseLong); }
    public long nextLong() { return take(Long::parseLong); }
    public boolean hasNextDouble() { return can(Double::parseDouble); }
    public double nextDouble() { return take(Double::parseDouble); }
    public boolean hasNextBoolean() { return can(Scanner::bool); }
    public boolean nextBoolean() { return take(Scanner::bool); }
    public void close() { closed = true; try { in.close(); } catch (IOException e) { } }
}
